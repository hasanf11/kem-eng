import * as migration_001_initial from './001_initial'

export const migrations = [
  {
    up: migration_001_initial.up,
    down: migration_001_initial.down,
    name: '001_initial',
  },
]
