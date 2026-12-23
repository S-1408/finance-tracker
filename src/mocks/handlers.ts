import { delay, http, HttpResponse } from "msw";
import { add, getAll, remove } from "./data";
import type { NewTransaction } from '@/features/transaction';
export const handlers = [
  http.get("*/api/transactions", async () => {
    await delay(300);
    return HttpResponse.json(getAll());
  }),

  http.post("*/api/transactions", async ({ request }) => {
    const data = (await request.json()) as NewTransaction;
    if (!data.description?.trim() || !(data.amount > 0)) {
      return HttpResponse.json(
        { message: "Enter a description and an amount above zero" },
        { status: 400 },
      );
    }
    return HttpResponse.json(add(data), { status: 201 });
  }),

  http.delete("*/api/transactions/:id",({params})=>{
    if(!remove(Number(params.id))){
        return HttpResponse.json({message: "Transaction not found" }, { status: 404 })
    }
    return new HttpResponse(null,{status:204})
  })
];
