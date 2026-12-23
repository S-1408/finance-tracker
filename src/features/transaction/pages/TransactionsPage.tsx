import { getErrorMessage } from '@/lib/apiClient'
import { Summary, TransactionForm, TransactionList } from '@/features/transaction/components'
import { useCreateTransaction, useDeleteTransaction } from '@/features/transaction/hooks/mutations'
import { useTransactions } from '@/features/transaction/hooks/queries'

// Owns the server data for the transactions feature. The components below only receive props.
function TransactionsPage() {
  // Keep the query result as one object: TypeScript then knows `data` exists after the checks below.
  const transactions = useTransactions();
  const createTransaction = useCreateTransaction();
  const deleteTransaction = useDeleteTransaction();

  // A new attempt clears a mutation's old error, so only the latest failure shows.
  const addError = createTransaction.error && `Couldn't add the transaction. ${getErrorMessage(createTransaction.error)}`;
  const deleteError = deleteTransaction.error && `Couldn't delete the transaction. ${getErrorMessage(deleteTransaction.error)}`;

  // refetch() cancels a running request and starts again, so ignore clicks while one is running.
  const retry = () => {
    if (!transactions.isFetching) transactions.refetch();
  };
  const retryLabel = transactions.isFetching ? "Trying again…" : "Try again";

  if (transactions.isPending) {
    return <p role="status">Loading transactions…</p>;
  }

  // Only the first load failing hides the feature. A failed background refresh keeps the data on screen.
  if (transactions.isLoadingError) {
    return (
      <div role="alert">
        <p>Couldn't load your transactions. {getErrorMessage(transactions.error)}</p>
        <button type="button" onClick={retry}>{retryLabel}</button>
      </div>
    );
  }

  return (
    <>
      {transactions.isRefetchError && (
        <div role="alert">
          <p>Couldn't refresh your transactions, so they may be out of date.</p>
          <button type="button" onClick={retry}>{retryLabel}</button>
        </div>
      )}

      <Summary transactions={transactions.data} />

      <TransactionForm onAdd={createTransaction.mutateAsync} />
      {addError && <p role="alert">{addError}</p>}

      <TransactionList transactions={transactions.data} onDelete={deleteTransaction.mutateAsync} />
      {deleteError && <p role="alert">{deleteError}</p>}
    </>
  );
}

export default TransactionsPage
