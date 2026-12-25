using Microsoft.EntityFrameworkCore.Migrations;
using System;

#nullable disable

namespace LifeSync.API.Persistence.Migrations;

/// <inheritdoc />
public partial class TransactionDates : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<DateOnly>(
            name: "Date",
            table: "IncomeTransactions",
            type: "date",
            nullable: false,
            oldClrType: typeof(DateTime),
            oldType: "datetime2");

        migrationBuilder.AlterColumn<DateOnly>(
            name: "Date",
            table: "ExpenseTransactions",
            type: "date",
            nullable: false,
            oldClrType: typeof(DateTime),
            oldType: "datetime2");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<DateTime>(
            name: "Date",
            table: "IncomeTransactions",
            type: "datetime2",
            nullable: false,
            oldClrType: typeof(DateOnly),
            oldType: "date");

        migrationBuilder.AlterColumn<DateTime>(
            name: "Date",
            table: "ExpenseTransactions",
            type: "datetime2",
            nullable: false,
            oldClrType: typeof(DateOnly),
            oldType: "date");
    }
}