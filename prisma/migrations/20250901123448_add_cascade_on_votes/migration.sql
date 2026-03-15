-- DropForeignKey
ALTER TABLE "public"."votes" DROP CONSTRAINT "votes_electionId_fkey";

-- AddForeignKey
ALTER TABLE "public"."votes" ADD CONSTRAINT "votes_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "public"."elections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
