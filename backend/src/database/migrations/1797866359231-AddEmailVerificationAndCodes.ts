import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmailVerificationAndCodes1797866359231 implements MigrationInterface {
    name = 'AddEmailVerificationAndCodes1797866359231'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "verification_codes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "monitor_id" uuid NOT NULL, "code_hash" character varying(255) NOT NULL, "type" character varying(30) NOT NULL, "expires_at" TIMESTAMP NOT NULL, "used_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_18741b6b8bf1680dbf5057421d7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "monitors" ADD "email_verified_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "verification_codes" ADD CONSTRAINT "FK_df0dad4cf0825228471d5a62d06" FOREIGN KEY ("monitor_id") REFERENCES "monitors"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "verification_codes" DROP CONSTRAINT "FK_df0dad4cf0825228471d5a62d06"`);
        await queryRunner.query(`ALTER TABLE "monitors" DROP COLUMN "email_verified_at"`);
        await queryRunner.query(`DROP TABLE "verification_codes"`);
    }

}
