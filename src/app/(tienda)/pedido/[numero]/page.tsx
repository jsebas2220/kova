import { Suspense } from "react";
import { OrderConfirmation } from "@/components/cart/OrderConfirmation";

export default function OrderPage(props: PageProps<"/pedido/[numero]">) {
  return (
    <Suspense fallback={<div className="container-k py-32 text-center text-neutral-400">Cargando…</div>}>
      <OrderConfirmation params={props.params} />
    </Suspense>
  );
}
