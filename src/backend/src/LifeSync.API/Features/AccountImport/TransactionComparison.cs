using LifeSync.API.Features.AccountImport.Models;

namespace LifeSync.API.Features.AccountImport;

public static class TransactionComparison
{
    public static (List<ImportTransaction> New, List<ImportTransaction> Skipped) Split(
        IEnumerable<ImportTransaction> existing,
        IEnumerable<ImportTransaction> incoming)
    {
        Dictionary<ImportTransaction, int> unmatched = existing.CountBy(t => t).ToDictionary();
        List<ImportTransaction> newTransactions = [];
        List<ImportTransaction> skippedTransactions = [];

        foreach (ImportTransaction transaction in incoming)
        {
            if (unmatched.TryGetValue(transaction, out int count) && count > 0)
            {
                unmatched[transaction] = count - 1;
                skippedTransactions.Add(transaction);
            }
            else
            {
                newTransactions.Add(transaction);
            }
        }

        return (newTransactions, skippedTransactions);
    }
}