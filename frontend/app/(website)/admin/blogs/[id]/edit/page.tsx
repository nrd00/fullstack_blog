
import EditBlogContent from "@/components/admin/EditBlogContent";

type EditPageProps = {
  params: Promise<{
    id: string;
  }>;
};
export const instant = false;

export default async function EditBlogPage({ params }: EditPageProps) {
  const { id } = await params;

  return <EditBlogContent id={id} />;
}
