using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TodoApi.Migrations
{
    /// <inheritdoc />
    public partial class ConvertDateTimeToUnixTime : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TodoItems]') AND type in (N'U'))
BEGIN
    -- Case 2: Table exists. Check if CreatedAt is datetime2 or datetime.
    IF EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID(N'[dbo].[TodoItems]') 
        AND name = 'CreatedAt' 
        AND system_type_id IN (
            SELECT system_type_id FROM sys.types WHERE name IN ('datetime', 'datetime2')
        )
    )
    BEGIN
        -- Add temporary nullable columns
        ALTER TABLE [TodoItems] ADD [CreatedAt_Temp] nvarchar(max) NULL;
        ALTER TABLE [TodoItems] ADD [UpdatedAt_Temp] nvarchar(max) NULL;

        -- Use dynamic SQL to bypass parse-time validation of newly added columns in the same batch
        EXEC('
            UPDATE [TodoItems]
            SET [CreatedAt_Temp] = CAST(DATEDIFF(second, ''1970-01-01 00:00:00'', [CreatedAt]) AS nvarchar(max)),
                [UpdatedAt_Temp] = CASE 
                    WHEN [UpdatedAt] IS NOT NULL THEN CAST(DATEDIFF(second, ''1970-01-01 00:00:00'', [UpdatedAt]) AS nvarchar(max))
                    ELSE NULL 
                END
        ');

        -- Drop the old datetime columns
        ALTER TABLE [TodoItems] DROP COLUMN [CreatedAt];
        ALTER TABLE [TodoItems] DROP COLUMN [UpdatedAt];

        -- Rename the temporary columns to the final names
        EXEC sp_rename 'dbo.TodoItems.CreatedAt_Temp', 'CreatedAt', 'COLUMN';
        EXEC sp_rename 'dbo.TodoItems.UpdatedAt_Temp', 'UpdatedAt', 'COLUMN';

        -- Make CreatedAt NOT NULL since it's required in the model
        EXEC('UPDATE [TodoItems] SET [CreatedAt] = CAST(DATEDIFF(second, ''1970-01-01 00:00:00'', GETUTCDATE()) AS nvarchar(max)) WHERE [CreatedAt] IS NULL');
        ALTER TABLE [TodoItems] ALTER COLUMN [CreatedAt] nvarchar(max) NOT NULL;
    END
END
ELSE
BEGIN
    -- Case 1: Table does not exist. Create it from scratch.
    CREATE TABLE [TodoItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [IsCompleted] bit NOT NULL,
        [CreatedAt] nvarchar(max) NOT NULL,
        [UpdatedAt] nvarchar(max) NULL,
        CONSTRAINT [PK_TodoItems] PRIMARY KEY ([Id])
    );
END
");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TodoItems");
        }
    }
}
