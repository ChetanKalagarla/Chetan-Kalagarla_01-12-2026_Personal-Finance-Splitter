--
-- PostgreSQL database dump
--

\restrict nuI6RyqjszCzsSgvmHHlCfzrH4sC3AXJ0HNgsf7r4kgbdanqe5hxBC1uw0e3BeI

-- Dumped from database version 17.12
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: add_expense_group_member(uuid, uuid, text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.add_expense_group_member(p_group_id uuid, p_admin_id uuid, p_email text) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
DECLARE
    target_user_id uuid;
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.group_members
        WHERE group_id = p_group_id
        AND user_id = p_admin_id
        AND role = 'admin'
    ) THEN
        RETURN 'forbidden';
    END IF;

    SELECT id INTO target_user_id
    FROM auth.users
    WHERE lower(email) = lower(trim(p_email))
    AND email_confirmed_at IS NOT NULL
    LIMIT 1;

    IF target_user_id IS NULL THEN
        RETURN 'user_not_found';
    END IF;

    INSERT INTO public.group_members (
        group_id,
        user_id,
        role
    )
    VALUES (
        p_group_id,
        target_user_id,
        'member'
    )
    ON CONFLICT (group_id, user_id)
    DO NOTHING;

    IF NOT FOUND THEN
        RETURN 'already_member';
    END IF;

    RETURN 'success';
END;
$$;


ALTER FUNCTION public.add_expense_group_member(p_group_id uuid, p_admin_id uuid, p_email text) OWNER TO postgres;

--
-- Name: calculate_group_balances(uuid, uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.calculate_group_balances(p_group_id uuid, p_user_id uuid) RETURNS TABLE(user_id uuid, full_name text, total_paid numeric, total_share numeric, settlements_sent numeric, settlements_received numeric, net_balance numeric)
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN

    IF NOT EXISTS (
        SELECT 1
        FROM public.group_members gm
        WHERE gm.group_id = p_group_id
        AND gm.user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'Access denied'
            USING ERRCODE = '42501';
    END IF;

    RETURN QUERY

    WITH paid AS (
        SELECT
            e.paid_by AS uid,
            SUM(e.amount) AS total
        FROM public.expenses e
        WHERE e.group_id = p_group_id
        GROUP BY e.paid_by
    ),

    shares AS (
        SELECT
            es.user_id AS uid,
            SUM(es.amount) AS total
        FROM public.expense_splits es
        WHERE es.group_id = p_group_id
        GROUP BY es.user_id
    ),

    sent AS (
        SELECT
            s.from_user AS uid,
            SUM(s.amount) AS total
        FROM public.settlements s
        WHERE s.group_id = p_group_id
        AND s.status = 'completed'
        GROUP BY s.from_user
    ),

    received AS (
        SELECT
            s.to_user AS uid,
            SUM(s.amount) AS total
        FROM public.settlements s
        WHERE s.group_id = p_group_id
        AND s.status = 'completed'
        GROUP BY s.to_user
    )

    SELECT
        gm.user_id,
        p.full_name,

        COALESCE(pd.total, 0),
        COALESCE(sh.total, 0),
        COALESCE(st.total, 0),
        COALESCE(rc.total, 0),

        COALESCE(pd.total, 0)
        - COALESCE(sh.total, 0)
        + COALESCE(st.total, 0)
        - COALESCE(rc.total, 0)

    FROM public.group_members gm

    JOIN public.profiles p
        ON p.id = gm.user_id

    LEFT JOIN paid pd
        ON pd.uid = gm.user_id

    LEFT JOIN shares sh
        ON sh.uid = gm.user_id

    LEFT JOIN sent st
        ON st.uid = gm.user_id

    LEFT JOIN received rc
        ON rc.uid = gm.user_id

    WHERE gm.group_id = p_group_id

    ORDER BY gm.user_id;

END;
$$;


ALTER FUNCTION public.calculate_group_balances(p_group_id uuid, p_user_id uuid) OWNER TO postgres;

--
-- Name: confirm_group_settlement(uuid, uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.confirm_group_settlement(p_settlement_id uuid, p_user_id uuid) RETURNS uuid
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
    v_payment public.settlements%ROWTYPE;
    v_allowed numeric;
BEGIN

    SELECT *
    INTO v_payment
    FROM public.settlements
    WHERE id = p_settlement_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Settlement not found';
    END IF;

    IF v_payment.to_user IS DISTINCT FROM p_user_id THEN
        RAISE EXCEPTION 'Only the receiver can confirm payment'
            USING ERRCODE = '42501';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_payment.group_id::text, 0)
    );

    SELECT *
    INTO v_payment
    FROM public.settlements
    WHERE id = p_settlement_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Settlement not found';
    END IF;

    IF v_payment.status <> 'pending' THEN
        RAISE EXCEPTION 'Settlement is not pending';
    END IF;

    SELECT d.amount
    INTO v_allowed
    FROM public.simplify_group_debts(
        v_payment.group_id, p_user_id
    ) d
    WHERE d.from_user = v_payment.from_user
    AND d.to_user = v_payment.to_user;

    IF v_allowed IS NULL
       OR v_payment.amount > v_allowed THEN
        RAISE EXCEPTION
            'Outstanding balance has changed';
    END IF;

    UPDATE public.settlements
    SET status = 'completed'
    WHERE id = p_settlement_id;

    RETURN p_settlement_id;

END;
$$;


ALTER FUNCTION public.confirm_group_settlement(p_settlement_id uuid, p_user_id uuid) OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: groups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.groups (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.groups OWNER TO postgres;

--
-- Name: create_expense_group(text, text, uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.create_expense_group(p_name text, p_description text, p_user_id uuid) RETURNS public.groups
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
    new_group public.groups;
BEGIN
    IF p_name IS NULL
       OR length(trim(p_name)) = 0
       OR length(trim(p_name)) > 100 THEN
        RAISE EXCEPTION 'Invalid group name';
    END IF;

    INSERT INTO public.groups (
        name,
        description,
        created_by
    )
    VALUES (
        trim(p_name),
        NULLIF(trim(p_description), ''),
        p_user_id
    )
    RETURNING * INTO new_group;

    INSERT INTO public.group_members (
        group_id,
        user_id,
        role
    )
    VALUES (
        new_group.id,
        p_user_id,
        'admin'
    );

    RETURN new_group;
END;
$$;


ALTER FUNCTION public.create_expense_group(p_name text, p_description text, p_user_id uuid) OWNER TO postgres;

--
-- Name: create_split_expense(uuid, uuid, uuid, uuid, text, text, numeric, date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.create_split_expense(p_group_id uuid, p_user_id uuid, p_paid_by uuid, p_category_id uuid, p_title text, p_description text, p_amount numeric, p_expense_date date) RETURNS uuid
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
    v_expense_id uuid;
    v_members uuid[];
    v_member_count integer;
    v_total_paise bigint;
    v_base_paise bigint;
    v_remainder bigint;
    v_share bigint;
    v_index integer;
BEGIN
    -- Verify requesting user's membership
    IF NOT EXISTS (
        SELECT 1
        FROM public.group_members
        WHERE group_id = p_group_id
        AND user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'Access denied'
            USING ERRCODE = '42501';
    END IF;

    -- Verify payer's membership
    IF NOT EXISTS (
        SELECT 1
        FROM public.group_members
        WHERE group_id = p_group_id
        AND user_id = p_paid_by
    ) THEN
        RAISE EXCEPTION 'Payer must be a group member';
    END IF;

    -- Validate amount
    IF p_amount IS NULL
       OR p_amount::text IN ('NaN', 'Infinity', '-Infinity')
       OR p_amount <= 0
       OR p_amount > 9999999999.99
       OR p_amount <> round(p_amount, 2) THEN
        RAISE EXCEPTION 'Invalid expense amount';
    END IF;

    -- Validate title
    IF p_title IS NULL OR trim(p_title) = '' THEN
        RAISE EXCEPTION 'Expense title is required';
    END IF;

    -- Validate category
    IF NOT EXISTS (
        SELECT 1 FROM public.categories
        WHERE id = p_category_id
    ) THEN
        RAISE EXCEPTION 'Invalid category';
    END IF;

    -- Get all group members
    SELECT array_agg(user_id ORDER BY user_id)
    INTO v_members
    FROM public.group_members
    WHERE group_id = p_group_id;

    v_member_count := cardinality(v_members);

    IF coalesce(v_member_count, 0) = 0 THEN
        RAISE EXCEPTION 'Group has no members';
    END IF;

    -- Calculate exact shares in paise
    v_total_paise := (p_amount * 100)::bigint;
    v_base_paise := v_total_paise / v_member_count;
    v_remainder := v_total_paise % v_member_count;

    -- Create expense
    INSERT INTO public.expenses (
        group_id,
        paid_by,
        category_id,
        title,
        description,
        amount,
        expense_date
    )
    VALUES (
        p_group_id,
        p_paid_by,
        p_category_id,
        trim(p_title),
        p_description,
        p_amount,
        p_expense_date
    )
    RETURNING id INTO v_expense_id;

    -- Create individual expense splits
    FOR v_index IN 1..v_member_count LOOP

        v_share := v_base_paise;

        IF v_index <= v_remainder THEN
            v_share := v_share + 1;
        END IF;

        INSERT INTO public.expense_splits (
            expense_id,
            group_id,
            user_id,
            amount
        )
        VALUES (
            v_expense_id,
            p_group_id,
            v_members[v_index],
            v_share::numeric / 100
        );

    END LOOP;

    RETURN v_expense_id;
END;
$$;


ALTER FUNCTION public.create_split_expense(p_group_id uuid, p_user_id uuid, p_paid_by uuid, p_category_id uuid, p_title text, p_description text, p_amount numeric, p_expense_date date) OWNER TO postgres;

--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
    INSERT INTO public.profiles (
        id,
        full_name
    )
    VALUES (
        NEW.id,
        COALESCE(
            NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
            'SplitMate User'
        )
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;


ALTER FUNCTION public.handle_new_user() OWNER TO postgres;

--
-- Name: record_group_settlement(uuid, uuid, uuid, numeric); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.record_group_settlement(p_group_id uuid, p_user_id uuid, p_to_user uuid, p_amount numeric) RETURNS uuid
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
    v_allowed numeric;
    v_pending numeric;
    v_id uuid;
BEGIN

    IF p_amount IS NULL
       OR p_amount::text IN ('NaN', 'Infinity', '-Infinity')
       OR p_amount <= 0
       OR p_amount > 9999999999.99
       OR p_amount <> round(p_amount, 2) THEN
        RAISE EXCEPTION 'Invalid payment amount';
    END IF;

    IF p_user_id = p_to_user THEN
        RAISE EXCEPTION 'Self-payment is not allowed';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended(p_group_id::text, 0)
    );

    SELECT d.amount
    INTO v_allowed
    FROM public.simplify_group_debts(
        p_group_id, p_user_id
    ) d
    WHERE d.from_user = p_user_id
    AND d.to_user = p_to_user;

    SELECT COALESCE(SUM(s.amount), 0)
    INTO v_pending
    FROM public.settlements s
    WHERE s.group_id = p_group_id
    AND s.from_user = p_user_id
    AND s.to_user = p_to_user
    AND s.status = 'pending';

    IF v_allowed IS NULL
       OR p_amount > v_allowed - v_pending THEN
        RAISE EXCEPTION
            'Payment exceeds available outstanding debt';
    END IF;

    INSERT INTO public.settlements (
        group_id,
        from_user,
        to_user,
        amount,
        status
    )
    VALUES (
        p_group_id,
        p_user_id,
        p_to_user,
        p_amount,
        'pending'
    )
    RETURNING id INTO v_id;

    RETURN v_id;

END;
$$;


ALTER FUNCTION public.record_group_settlement(p_group_id uuid, p_user_id uuid, p_to_user uuid, p_amount numeric) OWNER TO postgres;

--
-- Name: simplify_group_debts(uuid, uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.simplify_group_debts(p_group_id uuid, p_user_id uuid) RETURNS TABLE(from_user uuid, to_user uuid, amount numeric)
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
    debtor_ids uuid[];
    debtor_amounts numeric[];
    creditor_ids uuid[];
    creditor_amounts numeric[];
    i integer := 1;
    j integer := 1;
    payment numeric;
BEGIN

    SELECT
        array_agg(b.user_id ORDER BY b.net_balance, b.user_id),
        array_agg(-b.net_balance ORDER BY b.net_balance, b.user_id)
    INTO debtor_ids, debtor_amounts
    FROM public.calculate_group_balances(
        p_group_id, p_user_id
    ) b
    WHERE b.net_balance < 0;

    SELECT
        array_agg(b.user_id ORDER BY b.net_balance DESC, b.user_id),
        array_agg(b.net_balance ORDER BY b.net_balance DESC, b.user_id)
    INTO creditor_ids, creditor_amounts
    FROM public.calculate_group_balances(
        p_group_id, p_user_id
    ) b
    WHERE b.net_balance > 0;

    WHILE i <= COALESCE(cardinality(debtor_ids), 0)
      AND j <= COALESCE(cardinality(creditor_ids), 0)
    LOOP

        payment := LEAST(
            debtor_amounts[i],
            creditor_amounts[j]
        );

        from_user := debtor_ids[i];
        to_user := creditor_ids[j];
        amount := payment;

        RETURN NEXT;

        debtor_amounts[i] :=
            debtor_amounts[i] - payment;

        creditor_amounts[j] :=
            creditor_amounts[j] - payment;

        IF debtor_amounts[i] = 0 THEN
            i := i + 1;
        END IF;

        IF creditor_amounts[j] = 0 THEN
            j := j + 1;
        END IF;

    END LOOP;

END;
$$;


ALTER FUNCTION public.simplify_group_debts(p_group_id uuid, p_user_id uuid) OWNER TO postgres;

--
-- Name: ai_insights; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ai_insights (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    insight_type text NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.ai_insights OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    color text DEFAULT '#7C3AED'::text NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: expense_splits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.expense_splits (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    expense_id uuid NOT NULL,
    group_id uuid NOT NULL,
    user_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    CONSTRAINT expense_splits_amount_check CHECK ((amount >= (0)::numeric))
);


ALTER TABLE public.expense_splits OWNER TO postgres;

--
-- Name: expenses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.expenses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    group_id uuid NOT NULL,
    paid_by uuid NOT NULL,
    category_id uuid,
    title text NOT NULL,
    description text,
    amount numeric(12,2) NOT NULL,
    expense_date date DEFAULT CURRENT_DATE NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT expenses_amount_check CHECK ((amount > (0)::numeric))
);


ALTER TABLE public.expenses OWNER TO postgres;

--
-- Name: group_members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.group_members (
    group_id uuid NOT NULL,
    user_id uuid NOT NULL,
    role text DEFAULT 'member'::text NOT NULL,
    joined_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT group_members_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'member'::text])))
);


ALTER TABLE public.group_members OWNER TO postgres;

--
-- Name: profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    full_name text NOT NULL,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.profiles OWNER TO postgres;

--
-- Name: settlements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.settlements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    group_id uuid NOT NULL,
    from_user uuid NOT NULL,
    to_user uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT settlements_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT settlements_check CHECK ((from_user <> to_user)),
    CONSTRAINT settlements_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'completed'::text, 'cancelled'::text])))
);


ALTER TABLE public.settlements OWNER TO postgres;

--
-- Name: ai_insights ai_insights_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ai_insights
    ADD CONSTRAINT ai_insights_pkey PRIMARY KEY (id);


--
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: expense_splits expense_splits_expense_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expense_splits
    ADD CONSTRAINT expense_splits_expense_id_user_id_key UNIQUE (expense_id, user_id);


--
-- Name: expense_splits expense_splits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expense_splits
    ADD CONSTRAINT expense_splits_pkey PRIMARY KEY (id);


--
-- Name: expenses expenses_id_group_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_id_group_id_key UNIQUE (id, group_id);


--
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- Name: group_members group_members_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.group_members
    ADD CONSTRAINT group_members_pkey PRIMARY KEY (group_id, user_id);


--
-- Name: groups groups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.groups
    ADD CONSTRAINT groups_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: settlements settlements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.settlements
    ADD CONSTRAINT settlements_pkey PRIMARY KEY (id);


--
-- Name: idx_expenses_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_date ON public.expenses USING btree (expense_date);


--
-- Name: idx_expenses_group; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_group ON public.expenses USING btree (group_id);


--
-- Name: idx_insights_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_insights_user ON public.ai_insights USING btree (user_id);


--
-- Name: idx_members_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_members_user ON public.group_members USING btree (user_id);


--
-- Name: idx_settlements_group; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_settlements_group ON public.settlements USING btree (group_id);


--
-- Name: idx_splits_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_splits_user ON public.expense_splits USING btree (user_id);


--
-- Name: ai_insights ai_insights_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ai_insights
    ADD CONSTRAINT ai_insights_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id);


--
-- Name: expense_splits expense_splits_expense_id_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expense_splits
    ADD CONSTRAINT expense_splits_expense_id_group_id_fkey FOREIGN KEY (expense_id, group_id) REFERENCES public.expenses(id, group_id) ON DELETE CASCADE;


--
-- Name: expense_splits expense_splits_group_id_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expense_splits
    ADD CONSTRAINT expense_splits_group_id_user_id_fkey FOREIGN KEY (group_id, user_id) REFERENCES public.group_members(group_id, user_id);


--
-- Name: expenses expenses_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: expenses expenses_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_group_id_fkey FOREIGN KEY (group_id) REFERENCES public.groups(id);


--
-- Name: expenses expenses_group_id_paid_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_group_id_paid_by_fkey FOREIGN KEY (group_id, paid_by) REFERENCES public.group_members(group_id, user_id);


--
-- Name: expenses expenses_paid_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_paid_by_fkey FOREIGN KEY (paid_by) REFERENCES public.profiles(id);


--
-- Name: group_members group_members_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.group_members
    ADD CONSTRAINT group_members_group_id_fkey FOREIGN KEY (group_id) REFERENCES public.groups(id) ON DELETE CASCADE;


--
-- Name: group_members group_members_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.group_members
    ADD CONSTRAINT group_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id);


--
-- Name: groups groups_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.groups
    ADD CONSTRAINT groups_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id);


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: settlements settlements_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.settlements
    ADD CONSTRAINT settlements_group_id_fkey FOREIGN KEY (group_id) REFERENCES public.groups(id);


--
-- Name: settlements settlements_group_id_from_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.settlements
    ADD CONSTRAINT settlements_group_id_from_user_fkey FOREIGN KEY (group_id, from_user) REFERENCES public.group_members(group_id, user_id);


--
-- Name: settlements settlements_group_id_to_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.settlements
    ADD CONSTRAINT settlements_group_id_to_user_fkey FOREIGN KEY (group_id, to_user) REFERENCES public.group_members(group_id, user_id);


--
-- Name: ai_insights; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.ai_insights ENABLE ROW LEVEL SECURITY;

--
-- Name: categories; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

--
-- Name: expense_splits; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.expense_splits ENABLE ROW LEVEL SECURITY;

--
-- Name: expenses; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

--
-- Name: group_members; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

--
-- Name: groups; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: settlements; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: FUNCTION add_expense_group_member(p_group_id uuid, p_admin_id uuid, p_email text); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.add_expense_group_member(p_group_id uuid, p_admin_id uuid, p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.add_expense_group_member(p_group_id uuid, p_admin_id uuid, p_email text) TO service_role;


--
-- Name: FUNCTION calculate_group_balances(p_group_id uuid, p_user_id uuid); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.calculate_group_balances(p_group_id uuid, p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.calculate_group_balances(p_group_id uuid, p_user_id uuid) TO service_role;


--
-- Name: FUNCTION confirm_group_settlement(p_settlement_id uuid, p_user_id uuid); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.confirm_group_settlement(p_settlement_id uuid, p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.confirm_group_settlement(p_settlement_id uuid, p_user_id uuid) TO service_role;


--
-- Name: TABLE groups; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT ON TABLE public.groups TO service_role;


--
-- Name: FUNCTION create_expense_group(p_name text, p_description text, p_user_id uuid); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.create_expense_group(p_name text, p_description text, p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.create_expense_group(p_name text, p_description text, p_user_id uuid) TO service_role;


--
-- Name: FUNCTION create_split_expense(p_group_id uuid, p_user_id uuid, p_paid_by uuid, p_category_id uuid, p_title text, p_description text, p_amount numeric, p_expense_date date); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.create_split_expense(p_group_id uuid, p_user_id uuid, p_paid_by uuid, p_category_id uuid, p_title text, p_description text, p_amount numeric, p_expense_date date) FROM PUBLIC;
GRANT ALL ON FUNCTION public.create_split_expense(p_group_id uuid, p_user_id uuid, p_paid_by uuid, p_category_id uuid, p_title text, p_description text, p_amount numeric, p_expense_date date) TO service_role;


--
-- Name: FUNCTION handle_new_user(); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;


--
-- Name: FUNCTION record_group_settlement(p_group_id uuid, p_user_id uuid, p_to_user uuid, p_amount numeric); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.record_group_settlement(p_group_id uuid, p_user_id uuid, p_to_user uuid, p_amount numeric) FROM PUBLIC;
GRANT ALL ON FUNCTION public.record_group_settlement(p_group_id uuid, p_user_id uuid, p_to_user uuid, p_amount numeric) TO service_role;


--
-- Name: FUNCTION simplify_group_debts(p_group_id uuid, p_user_id uuid); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.simplify_group_debts(p_group_id uuid, p_user_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION public.simplify_group_debts(p_group_id uuid, p_user_id uuid) TO service_role;


--
-- Name: TABLE ai_insights; Type: ACL; Schema: public; Owner: postgres
--

GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.ai_insights TO service_role;


--
-- Name: TABLE categories; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.categories TO service_role;


--
-- Name: TABLE expense_splits; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.expense_splits TO service_role;


--
-- Name: TABLE expenses; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.expenses TO service_role;


--
-- Name: TABLE group_members; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT ON TABLE public.group_members TO service_role;


--
-- Name: TABLE profiles; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.profiles TO service_role;


--
-- Name: TABLE settlements; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.settlements TO service_role;


--
-- Name: COLUMN settlements.status; Type: ACL; Schema: public; Owner: postgres
--

GRANT UPDATE(status) ON TABLE public.settlements TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--

\unrestrict nuI6RyqjszCzsSgvmHHlCfzrH4sC3AXJ0HNgsf7r4kgbdanqe5hxBC1uw0e3BeI

