import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddVariantsColumn1731220000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add variants column to gear table
        await queryRunner.addColumn(
            'gear',
            new TableColumn({
                name: 'variants',
                type: 'jsonb',
                isNullable: true,
                default: null,
            }),
        );

        // Add variants column to services table
        await queryRunner.addColumn(
            'services',
            new TableColumn({
                name: 'variants',
                type: 'jsonb',
                isNullable: true,
                default: null,
            }),
        );

        // Rename pricePerDay to price in services table
        await queryRunner.renameColumn('services', 'pricePerDay', 'price');

        // Add duration column to services table
        await queryRunner.addColumn(
            'services',
            new TableColumn({
                name: 'duration',
                type: 'int',
                isNullable: true,
                default: null,
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove duration column from services table
        await queryRunner.dropColumn('services', 'duration');

        // Rename price back to pricePerDay in services table
        await queryRunner.renameColumn('services', 'price', 'pricePerDay');

        // Remove variants column from services table
        await queryRunner.dropColumn('services', 'variants');

        // Remove variants column from gear table
        await queryRunner.dropColumn('gear', 'variants');
    }
}
