import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1798424046785 implements MigrationInterface {
    name = 'Init1798424046785'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "event_slots" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "eventId" uuid NOT NULL, "date" character varying(10) NOT NULL, "heureDebut" character varying(5) NOT NULL, "heureFin" character varying(5) NOT NULL, "ordre" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_71864a1b513e731deaee10964de" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "events" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "titre" character varying NOT NULL, "description" text NOT NULL, "categorie" text NOT NULL, "origin" text NOT NULL DEFAULT 'MANUAL', "ville" character varying NOT NULL, "lieu" character varying NOT NULL, "adresse" text, "latitude" real, "longitude" real, "theme" text, "caracteristiques" text, "imageUrl" text, "tarif" text DEFAULT 'Non renseigné', "contact" text, "dateDebut" TIMESTAMP WITH TIME ZONE NOT NULL, "dateFin" TIMESTAMP WITH TIME ZONE, "public" boolean NOT NULL DEFAULT false, "enAvant" boolean NOT NULL DEFAULT false, "isOwner" boolean NOT NULL DEFAULT false, "couleur" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "organisateurId" uuid, CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "email" character varying NOT NULL, "pseudo" character varying NOT NULL, "ville" character varying NOT NULL, "lieu" character varying NOT NULL, "profileImage" text, "numero" text, "bio" text, "passwordHash" character varying NOT NULL, "isAdmin" boolean NOT NULL DEFAULT false, "emailVerified" boolean NOT NULL DEFAULT false, "isBanned" boolean NOT NULL DEFAULT false, "emailVerificationToken" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_c18dc5127c28389fb4ca1d8fb3c" UNIQUE ("pseudo"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_notifications" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "userId" character varying NOT NULL, "type" character varying NOT NULL, "eventId" text, "groupId" text, "text" text NOT NULL, "active" boolean NOT NULL DEFAULT true, "notifDate" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_569622b0fd6e6ab3661de985a2b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_profile_reports" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "reason" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "reporterId" uuid NOT NULL, "reportedId" uuid NOT NULL, CONSTRAINT "PK_3cb0e64ecc55bc2fc6614af0a3f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_450842a13e6a7e74e6b034f4a4" ON "user_profile_reports" ("reporterId", "reportedId") `);
        await queryRunner.query(`CREATE TABLE "highlights" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "eventId" uuid NOT NULL, "startAt" TIMESTAMP WITH TIME ZONE NOT NULL, "endAt" TIMESTAMP WITH TIME ZONE NOT NULL, "priority" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d1c0c3c4b7c722041ea0c626411" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "etablissements" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "nom" text NOT NULL, "description" text, "adresse" text, "ville" text, "imageUrl" text, "types" text DEFAULT '', "tags" text DEFAULT '[]', "latitude" real, "longitude" real, "sourceUrl" text, "contact" text, "horaires" text, "heureOuverture" text, "heureFermeture" text, "public" boolean NOT NULL DEFAULT true, "featured" boolean NOT NULL DEFAULT false, "featuredTier" integer NOT NULL DEFAULT '0', "featuredStart" text, "featuredEnd" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "proprietaireId" uuid, CONSTRAINT "PK_7451c2494e724b35040748d0a65" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "conversation_messages" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "content" text NOT NULL, "status" text NOT NULL DEFAULT 'VISIBLE', "reportCount" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "groupId" uuid NOT NULL, "userId" uuid NOT NULL, CONSTRAINT "PK_113248f25c4c0a7c179b3f5a609" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "conversation_groups" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "title" text NOT NULL, "villeDepart" text, "trancheAge" text, "ambiance" text, "status" text NOT NULL DEFAULT 'OPEN', "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "eventId" uuid NOT NULL, "creatorId" uuid NOT NULL, CONSTRAINT "PK_3b744f3be8a84bf8107f9b09720" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "conversation_participants" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "active" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "groupId" uuid NOT NULL, "userId" uuid NOT NULL, CONSTRAINT "PK_61b51428ad9453f5921369fbe94" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_1a8486677d617e87fcf81aa0cc" ON "conversation_participants" ("groupId", "userId") `);
        await queryRunner.query(`CREATE TABLE "conversation_message_likes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "messageId" uuid NOT NULL, "userId" uuid NOT NULL, CONSTRAINT "PK_1779f225694b28dfd74cbd44c9c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_87e3ec3e0dc0cfb4e2830fde6e" ON "conversation_message_likes" ("messageId", "userId") `);
        await queryRunner.query(`CREATE TABLE "news" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "titre" character varying NOT NULL, "datePublication" date NOT NULL, "texte" text NOT NULL, "image" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_39a43dfcb6007180f04aff2357e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "conversation_blocks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "groupId" uuid NOT NULL, "blockerId" uuid NOT NULL, "blockedId" uuid NOT NULL, CONSTRAINT "PK_2c6cbb1ef59d1716c2c0ab886a7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_2fe8009a8b82290a4564515477" ON "conversation_blocks" ("groupId", "blockerId", "blockedId") `);
        await queryRunner.query(`CREATE TABLE "email_verification_codes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "email" character varying NOT NULL, "purpose" character varying NOT NULL, "codeHash" text NOT NULL, "userId" text, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "consumedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_5bb1cbeebcbcb38996911bff8d4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_favorites" ("usersId" uuid NOT NULL, "eventsId" uuid NOT NULL, CONSTRAINT "PK_6d8394f277eba6b48d1afa393d9" PRIMARY KEY ("usersId", "eventsId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_9b10bf53f6d16b355ce259098d" ON "user_favorites" ("usersId") `);
        await queryRunner.query(`CREATE INDEX "IDX_ef62f2ea193b526f1aa6d4de55" ON "user_favorites" ("eventsId") `);
        await queryRunner.query(`ALTER TABLE "event_slots" ADD CONSTRAINT "FK_2f202ed363b3f9844241670143a" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "events" ADD CONSTRAINT "FK_fddb6fe98389e5cdc672ece0308" FOREIGN KEY ("organisateurId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_profile_reports" ADD CONSTRAINT "FK_288787cf4be77478d8622fd8200" FOREIGN KEY ("reporterId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_profile_reports" ADD CONSTRAINT "FK_76c16d3e0ab92375faf676c0c3e" FOREIGN KEY ("reportedId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "highlights" ADD CONSTRAINT "FK_1af66bbce53f4f19d8c7de8cd48" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "etablissements" ADD CONSTRAINT "FK_1e1ebdc86309bc649ee3f6e1960" FOREIGN KEY ("proprietaireId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_messages" ADD CONSTRAINT "FK_f3ed4724685841a8cbb85afc12d" FOREIGN KEY ("groupId") REFERENCES "conversation_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_messages" ADD CONSTRAINT "FK_3a46283d969e7cb41a4da1a0cf5" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_groups" ADD CONSTRAINT "FK_23e8b9c4eeea64ccacbc8b8c484" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_groups" ADD CONSTRAINT "FK_0407185ca890960c6941de58c2d" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_participants" ADD CONSTRAINT "FK_e252460b400a76b9eea78a816f7" FOREIGN KEY ("groupId") REFERENCES "conversation_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_participants" ADD CONSTRAINT "FK_18c4ba3b127461649e5f5039dbf" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_message_likes" ADD CONSTRAINT "FK_e9d0e690810fc0c1f1d0b6a8c00" FOREIGN KEY ("messageId") REFERENCES "conversation_messages"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_message_likes" ADD CONSTRAINT "FK_cc680db5769063f6b5aa57b1602" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_blocks" ADD CONSTRAINT "FK_d1894990324cc9021e6ed1231f8" FOREIGN KEY ("groupId") REFERENCES "conversation_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_blocks" ADD CONSTRAINT "FK_a3dea475bfba0047bce96451d2d" FOREIGN KEY ("blockerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "conversation_blocks" ADD CONSTRAINT "FK_9c312efef8bd0b4491587801f78" FOREIGN KEY ("blockedId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_favorites" ADD CONSTRAINT "FK_9b10bf53f6d16b355ce259098d0" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_favorites" ADD CONSTRAINT "FK_ef62f2ea193b526f1aa6d4de555" FOREIGN KEY ("eventsId") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_favorites" DROP CONSTRAINT "FK_ef62f2ea193b526f1aa6d4de555"`);
        await queryRunner.query(`ALTER TABLE "user_favorites" DROP CONSTRAINT "FK_9b10bf53f6d16b355ce259098d0"`);
        await queryRunner.query(`ALTER TABLE "conversation_blocks" DROP CONSTRAINT "FK_9c312efef8bd0b4491587801f78"`);
        await queryRunner.query(`ALTER TABLE "conversation_blocks" DROP CONSTRAINT "FK_a3dea475bfba0047bce96451d2d"`);
        await queryRunner.query(`ALTER TABLE "conversation_blocks" DROP CONSTRAINT "FK_d1894990324cc9021e6ed1231f8"`);
        await queryRunner.query(`ALTER TABLE "conversation_message_likes" DROP CONSTRAINT "FK_cc680db5769063f6b5aa57b1602"`);
        await queryRunner.query(`ALTER TABLE "conversation_message_likes" DROP CONSTRAINT "FK_e9d0e690810fc0c1f1d0b6a8c00"`);
        await queryRunner.query(`ALTER TABLE "conversation_participants" DROP CONSTRAINT "FK_18c4ba3b127461649e5f5039dbf"`);
        await queryRunner.query(`ALTER TABLE "conversation_participants" DROP CONSTRAINT "FK_e252460b400a76b9eea78a816f7"`);
        await queryRunner.query(`ALTER TABLE "conversation_groups" DROP CONSTRAINT "FK_0407185ca890960c6941de58c2d"`);
        await queryRunner.query(`ALTER TABLE "conversation_groups" DROP CONSTRAINT "FK_23e8b9c4eeea64ccacbc8b8c484"`);
        await queryRunner.query(`ALTER TABLE "conversation_messages" DROP CONSTRAINT "FK_3a46283d969e7cb41a4da1a0cf5"`);
        await queryRunner.query(`ALTER TABLE "conversation_messages" DROP CONSTRAINT "FK_f3ed4724685841a8cbb85afc12d"`);
        await queryRunner.query(`ALTER TABLE "etablissements" DROP CONSTRAINT "FK_1e1ebdc86309bc649ee3f6e1960"`);
        await queryRunner.query(`ALTER TABLE "highlights" DROP CONSTRAINT "FK_1af66bbce53f4f19d8c7de8cd48"`);
        await queryRunner.query(`ALTER TABLE "user_profile_reports" DROP CONSTRAINT "FK_76c16d3e0ab92375faf676c0c3e"`);
        await queryRunner.query(`ALTER TABLE "user_profile_reports" DROP CONSTRAINT "FK_288787cf4be77478d8622fd8200"`);
        await queryRunner.query(`ALTER TABLE "events" DROP CONSTRAINT "FK_fddb6fe98389e5cdc672ece0308"`);
        await queryRunner.query(`ALTER TABLE "event_slots" DROP CONSTRAINT "FK_2f202ed363b3f9844241670143a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ef62f2ea193b526f1aa6d4de55"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9b10bf53f6d16b355ce259098d"`);
        await queryRunner.query(`DROP TABLE "user_favorites"`);
        await queryRunner.query(`DROP TABLE "email_verification_codes"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2fe8009a8b82290a4564515477"`);
        await queryRunner.query(`DROP TABLE "conversation_blocks"`);
        await queryRunner.query(`DROP TABLE "news"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_87e3ec3e0dc0cfb4e2830fde6e"`);
        await queryRunner.query(`DROP TABLE "conversation_message_likes"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1a8486677d617e87fcf81aa0cc"`);
        await queryRunner.query(`DROP TABLE "conversation_participants"`);
        await queryRunner.query(`DROP TABLE "conversation_groups"`);
        await queryRunner.query(`DROP TABLE "conversation_messages"`);
        await queryRunner.query(`DROP TABLE "etablissements"`);
        await queryRunner.query(`DROP TABLE "highlights"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_450842a13e6a7e74e6b034f4a4"`);
        await queryRunner.query(`DROP TABLE "user_profile_reports"`);
        await queryRunner.query(`DROP TABLE "user_notifications"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "events"`);
        await queryRunner.query(`DROP TABLE "event_slots"`);
    }

}
