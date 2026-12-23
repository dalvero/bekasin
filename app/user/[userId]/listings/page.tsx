import { redirect } from "next/navigation";

export default function UserListingsRedirectPage({
  params,
}: {
  params: { userId: string };
}) {
  redirect(`/store/${params.userId}`);
}
