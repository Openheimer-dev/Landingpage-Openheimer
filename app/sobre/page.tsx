import { redirect } from "next/navigation";

export default function RootSobrePage() {
  redirect("/pt-br/portfolio?tab=sobre");
}
