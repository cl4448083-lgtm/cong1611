import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Star } from "lucide-react";
import { reviewsApi } from "../../lib/api";
import { useStore } from "../../context/StoreContext";
import toast from "react-hot-toast";

export default function AccountReviews() {
  const { user } = useStore();
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    // Fetch user's own reviews - for demo, we'll use a simple approach
    // In production, backend would provide user's reviews list
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container-lux py-10">
      <h1 className="mb-8 font-display text-3xl font-semibold">My Reviews</h1>

      <div className="py-20 text-center">
        <Star size={48} className="mx-auto text-noir-300" />
        <p className="mt-4 font-display text-xl">Your reviews will appear here</p>
        <p className="mt-2 text-sm text-noir-500">
          Review products you've purchased to share your experience
        </p>
        <Link to="/shop" className="btn-primary mt-6">Discover Products</Link>
      </div>
    </div>
  );
}