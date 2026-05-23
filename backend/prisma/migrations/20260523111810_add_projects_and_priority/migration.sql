/*
  Warnings:

  - A unique constraint covering the columns `[name,projectId]` on the table `TaskTemplate` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `projectId` to the `TaskTemplate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `TaskTemplate` table without a default value. This is not possible if the table is not empty.

*/

-- Step 1: Create Project table
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- Step 2: Create a default project for existing tasks
INSERT INTO "Project" ("id", "name", "description", "createdBy", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'Default Project',
  'Auto-created project for existing tasks',
  (SELECT id FROM "User" WHERE role = 'ADMIN' LIMIT 1),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- Step 3: Drop old unique constraint
DROP INDEX "TaskTemplate_name_key";

-- Step 4: Add new columns with defaults for existing rows
ALTER TABLE "TaskTemplate" 
ADD COLUMN "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
ADD COLUMN "projectId" TEXT,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Step 5: Update existing tasks to use default project
UPDATE "TaskTemplate" 
SET "projectId" = (SELECT id FROM "Project" WHERE name = 'Default Project' LIMIT 1)
WHERE "projectId" IS NULL;

-- Step 6: Make projectId required
ALTER TABLE "TaskTemplate" ALTER COLUMN "projectId" SET NOT NULL;

-- Step 7: Create indexes
CREATE UNIQUE INDEX "Project_name_key" ON "Project"("name");
CREATE UNIQUE INDEX "TaskTemplate_name_projectId_key" ON "TaskTemplate"("name", "projectId");

-- Step 8: Add foreign key
ALTER TABLE "TaskTemplate" ADD CONSTRAINT "TaskTemplate_projectId_fkey" 
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
