
import { useState } from 'react'
import {
  CircleHelp,
  Search,
  ChevronDown,
  MessageCircle,
  Mail,
  BookOpen,
  Users,
  Receipt,
  Wallet,
  Sparkles,
  Send,
} from 'lucide-react'

const faqs = [
  {
    question: 'How do I create a group?',
    answer:
      'Open My Groups and use the Create Group option. Enter a group name and add the participants. Group creation will be connected to the database later.',
  },
  {
    question: 'How can I add a shared expense?',
    answer:
      'Open the Expenses page, select Add Expense, enter the expense details, choose the group and payer, and submit the form.',
  },
  {
    question: 'How are balances calculated?',
    answer:
      'SplitMate AI tracks who paid and who participated in an expense. It uses these records to calculate how much each participant owes or should receive.',
  },
  {
    question: 'How do I settle a payment?',
    answer:
      'Open Settlements to review pending balances. The current demonstration lets you mark a balance as settled. Actual payment integration will be added later.',
  },
  {
    question: 'What does the AI assistant do?',
    answer:
      'The planned AI assistant can understand expense descriptions and provide spending insights. The current AI chat is a demonstration and is not yet connected to Gemini.',
  },
  {
    question: 'Can I view my expense reports?',
    answer:
      'Yes. Open Reports & Analytics to view sample spending charts and category summaries. These will later use your actual expense records.',
  },
]

function Help() {
  const [search, setSearch] = useState('')
  const [openFaq, setOpenFaq] = useState(0)
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [sent, setSent] = useState(false)

  const filteredFaqs = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(search.toLowerCase()) ||
    faq.answer.toLowerCase().includes(search.toLowerCase())
  )

  function handleSubmit(event) {
    event.preventDefault()

    if (!subject.trim() || !description.trim()) return

    setSent(true)
    setSubject('')
    setDescription('')
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900">
          Help & Support
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Find answers and learn how to use SplitMate AI.
        </p>
      </section>

      {/* Support Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-indigo-100">
              <CircleHelp size={20} />
              <span className="text-sm font-semibold">SUPPORT CENTER</span>
            </div>

            <h3 className="mt-3 text-2xl font-bold">
              How can we help you?
            </h3>

            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
              Search for answers, explore common questions and learn
              how to manage shared expenses.
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-5">
            <MessageCircle size={42} />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-xl bg-white px-4">
          <Search size={20} className="text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for help..."
            className="w-full py-3 text-sm text-slate-800 outline-none"
          />
        </div>
      </section>

      {/* Help Categories */}
      <section>
        <h3 className="mb-4 text-lg font-bold text-slate-900">
          Browse Help Topics
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Groups',
              description: 'Create and manage groups.',
              icon: Users,
              color: 'bg-blue-100 text-blue-600',
            },
            {
              title: 'Expenses',
              description: 'Record and manage expenses.',
              icon: Receipt,
              color: 'bg-orange-100 text-orange-600',
            },
            {
              title: 'Settlements',
              description: 'Understand balances and payments.',
              icon: Wallet,
              color: 'bg-emerald-100 text-emerald-600',
            },
            {
              title: 'AI Features',
              description: 'Explore smart finance tools.',
              icon: Sparkles,
              color: 'bg-violet-100 text-violet-600',
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className={`inline-flex rounded-xl p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>

                <h4 className="mt-4 font-bold text-slate-900">
                  {item.title}
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
            <BookOpen size={21} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Frequently Asked Questions
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Answers to common questions about SplitMate AI.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((faq, index) => (
            <div
              key={faq.question}
              className="rounded-xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() =>
                  setOpenFaq(openFaq === index ? -1 : index)
                }
                className="flex w-full items-center justify-between gap-4 p-4 text-left"
              >
                <span className="text-sm font-semibold text-slate-800">
                  {faq.question}
                </span>

                <ChevronDown
                  size={19}
                  className={`shrink-0 text-slate-500 transition ${
                    openFaq === index ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openFaq === index && (
                <div className="border-t border-slate-100 px-4 py-4 text-sm leading-6 text-slate-600">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}

          {filteredFaqs.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No matching questions found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* Contact Support */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Mail size={21} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Contact Support
              </h3>
              <p className="text-sm text-slate-500">
                Send us your question or issue.
              </p>
            </div>
          </div>

          {sent ? (
            <div className="rounded-xl bg-emerald-50 p-5 text-sm text-emerald-700">
              Your message was recorded in this demonstration.
              A real support submission service will be connected later.
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-3 block font-semibold underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Subject
                </span>
                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Enter your subject"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe your issue..."
                  rows={4}
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </label>

              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Send size={17} />
                Submit Request
              </button>
            </form>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white">
          <div>
            <div className="inline-flex rounded-xl bg-white/10 p-3">
              <MessageCircle size={24} />
            </div>

            <h3 className="mt-5 text-xl font-bold">
              Need more assistance?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              Use the support request form to describe your issue.
              Support submission will be connected to the backend later.
            </p>
          </div>

          <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold">SplitMate AI</p>
            <p className="mt-1 text-xs text-slate-400">
              Shared expenses, made simple.
            </p>
          </div>
        </div>

      </section>
    </div>
  )
}

export default Help
