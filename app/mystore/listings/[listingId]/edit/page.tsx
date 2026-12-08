"use client";

import { useParams } from "next/navigation";
import { ListingForm } from "../../components/ListingForm";

export default function EditListingPage() {
  const params = useParams();
  const listingId = params?.listingId as string;

  return <ListingForm mode="edit" listingId={listingId} />;
}
