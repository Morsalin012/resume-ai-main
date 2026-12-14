"use client";

import Post from "@/components/common/Post";
import CategoryList from "@/components/page-specific/CategoryList";
import NewPost from "@/components/page-specific/NewPost";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRetrieveFeedQuery } from "@/redux/features/postApiSlice";
export default function Feed() {
  const { data, isLoading, isError } = useRetrieveFeedQuery(undefined);

  if (isLoading) return <div>Loading...</div>;
  if (isError) {
    return (
      <p role="alert" className="p-6 text-center text-gray-600">
        The feed could not be loaded. Check the local API and try again.
      </p>
    );
  }
  const posts = data?.posts ?? [];

  return (
    <div className="grid grid-cols-5 gap-4">
      <div className="col-span-1 text-center"></div>
      <div className="col-span-3">
        <div className="flex justify-center pt-1">
          <NewPost />
        </div>
        <ScrollArea type="auto" className="mx-auto h-[690px] rounded-lg">
          {posts.length ? (
            posts.map((post) => (
              <Post
                key={`post_${post.id}`}
                user={post.user}
                post={post}
                isFeed
              />
            ))
          ) : (
            <p className="m-4 rounded-lg border border-dashed p-6 text-center text-gray-600">
              No posts yet. Create the first post to get the conversation started.
            </p>
          )}
        </ScrollArea>
      </div>
      <div className="col-span-1 p-4 text-center">
        <CategoryList />
      </div>
    </div>
  );
}
