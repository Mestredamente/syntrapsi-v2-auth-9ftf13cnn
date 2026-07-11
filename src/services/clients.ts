import pb from '@/lib/pocketbase/client'

export interface Client {
  id: string
  name: string
  email: string
  phone: string
  notes: string
  owner: string
  created: string
  updated: string
}

export const getClients = () => pb.collection<Client>('clients').getFullList({ sort: '-created' })
export const getClient = (id: string) => pb.collection<Client>('clients').getOne(id)
export const createClient = (data: Partial<Client>) =>
  pb.collection<Client>('clients').create({ ...data, owner: pb.authStore.record?.id })
export const updateClient = (id: string, data: Partial<Client>) =>
  pb.collection<Client>('clients').update(id, data)
export const deleteClient = (id: string) => pb.collection<Client>('clients').delete(id)
