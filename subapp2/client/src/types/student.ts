import type { Group } from './group'

export interface Student {
  id: number
  name: string
  groupCount: number
}

export interface StudentDetails extends Student {
  groups: Group[]
}