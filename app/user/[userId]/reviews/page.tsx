import { redirect } from "next/navigation";

export default function UserReviewsRedirectPage({
  params,
}: {
  params: { userId: string };
}) {
  redirect(`/store/${params.userId}`);
}
