import { Testimonials } from "@/components/sections/Testimonials";
import { SubPageHeader } from "@/components/ui/SubPageHeader";

export const metadata = {
  title: "Customer Reviews",
  description: "Read customer experiences with Amish Made Homes.",
};

export default function ReviewsPage() {
  return (
    <>
      <SubPageHeader badge="Plans" title={metadata.title} description={metadata.description}
        breadcrumbs={[{ label: "Customer Reviews" }]} />
      <Testimonials fullReviews />
    </>
  );
}
