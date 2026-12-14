"use client";

import Post from "@/components/common/Post";
import CategoryList from "@/components/page-specific/CategoryList";
import NewPost from "@/components/page-specific/NewPost";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  useRetrieveCategoryPostsQuery,
  useRetrieveCategoryQuery,
} from "@/redux/features/postApiSlice";
export default function Feed({ params }) {
  const {
    data: posts,
    isLoading,
    isError,
  } = useRetrieveCategoryPostsQuery(params.slung);
  const { data: category } = useRetrieveCategoryQuery(params.slung);

  if (isLoading) return <div>Loading...</div>;
  if (isError) {
    return (
      <p role="alert" className="p-6 text-center text-gray-600">
        This category could not be loaded. Check the local API and try again.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-4 w-full">
      <div className="w-full col-span-1 p-4 text-center"></div>
      <div className="col-span-3">
        <div className="w-full flex justify-center mb-2">
          <NewPost slung={params.slung} insideCategory />
        </div>
        <ScrollArea className="mx-auto h-[630px] py-1 p-4 rounded-lg">
          {posts?.posts?.length ? (
            posts.posts.map((post) => (
              <Post key={`post_${post.id}`} user={post.user} post={post} />
            ))
          ) : (
            <p className="rounded-lg border border-dashed p-6 text-center text-gray-600">
              No posts in this category yet. Create the first one.
            </p>
          )}
        </ScrollArea>
      </div>
      <div className="col-span-1 p-4 text-center">
        <CategoryList selectedCat={category?.category} />
      </div>
    </div>
  );
}
