import { useLocation, Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export default function OrderSuccess() {
  const { sellerSlug } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-neutral-200 max-w-lg w-full p-8 text-center space-y-4 shadow-sm">
        <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
        <h1 className="text-2xl font-extrabold text-neutral-900">Purchase Order Submitted</h1>
        {order ? (
          <div className="text-sm text-neutral-600 space-y-1">
            <p>
              Reference PO Number: <strong className="text-orange-600">{order.poNumber}</strong>
            </p>
            <p>
              Total Amount: <strong>₹{Number(order.grandTotal).toLocaleString('en-IN')}</strong>
            </p>
            <p className="text-xs text-neutral-500 pt-2">
              Confirmation details have been recorded for {order.buyer?.name}.
            </p>
          </div>
        ) : (
          <p className="text-sm text-neutral-600">Your purchase order has been received.</p>
        )}

        <div className="pt-4">
          <Link
            to={`/store/${sellerSlug || 'asianstigers'}`}
            className="inline-block px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
