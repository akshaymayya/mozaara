import * as migration_20260603_164125_mozaara_init from './20260603_164125_mozaara_init';

export const migrations = [
  {
    up: migration_20260603_164125_mozaara_init.up,
    down: migration_20260603_164125_mozaara_init.down,
    name: '20260603_164125_mozaara_init'
  },
];
