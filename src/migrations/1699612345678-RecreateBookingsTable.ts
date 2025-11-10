/* Migration disabled: project is configured to use synchronize:true in development
   per user request. This file is left as a no-op migration to avoid accidental
   schema changes if migrations are executed. */

import { MigrationInterface, QueryRunner } from 'typeorm';

export class DisabledRecreateBookingsTable1699612345678 implements MigrationInterface {
  name = 'DisabledRecreateBookingsTable1699612345678'

  public async up(_queryRunner: QueryRunner): Promise<void> {
    // intentionally no-op
  }

  public async down(_queryRunner: QueryRunner): Promise<void> {
    // intentionally no-op
  }
}