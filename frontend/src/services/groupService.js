import { apiRequest } from './api'

export const groupService = {
  getGroups(token) {
    return apiRequest('/api/groups', {
      method: 'GET',
      token,
    })
  },

  createGroup(token, name, description) {
    return apiRequest('/api/groups', {
      method: 'POST',
      token,
      body: JSON.stringify({
        name,
        description,
      }),
    })
  },

  getMembers(token, groupId) {
    return apiRequest(`/api/groups/${groupId}/members`, {
      method: 'GET',
      token,
    })
  },

  addMember(token, groupId, email) {
    return apiRequest(`/api/groups/${groupId}/members`, {
      method: 'POST',
      token,
      body: JSON.stringify({
        email,
      }),
    })
  },
}
