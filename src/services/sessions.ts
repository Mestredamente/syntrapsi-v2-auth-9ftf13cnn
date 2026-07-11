import pb from '@/lib/pocketbase/client'
import { Client } from './clients'

export interface Session {
  id: string
  client: string
  date: string
  duration: number
  notes: string
  status: 'scheduled' | 'completed' | 'cancelled'
  owner: string
  created: string
  updated: string
  expand?: {
    client: Client
  }
}

export const getSessions = () =>
  pb.collection<Session>('sessions').getFullList({ sort: '-date', expand: 'client' })
export const getSession = (id: string) =>
  pb.collection<Session>('sessions').getOne(id, { expand: 'client' })
export const createSession = (data: Partial<Session>) =>
  pb.collection<Session>('sessions').create({ ...data, owner: pb.authStore.record?.id })
export const updateSession = (id: string, data: Partial<Session>) =>
  pb.collection<Session>('sessions').update(id, data)
export const deleteSession = (id: string) => pb.collection<Session>('sessions').delete(id)
