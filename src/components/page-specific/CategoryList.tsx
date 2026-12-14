"use client";

import { useRetrieveCategoryListQuery } from "@/redux/features/postApiSlice";
import Link from "next/link";
import { FaRegCircleDot } from "react-icons/fa6";

export default function CategoryList({ selectedCat = null }) {
  const { data, isLoading, isError } = useRetrieveCategoryListQuery(undefined);
  if (isLoading) return <div>Loading...</div>;

  const categories = data?.categories;
  if (isError || !Array.isArray(categories)) {
    return (
      <div role="alert" className="text-sm text-gray-600">
        Categories could not be loaded. Check the local API and try again.
      </div>
    );
  }

  const handleSelectCategory = (e, category) => {
    // console.log(selectedCat, category);
    if (selectedCat?.id == category?.id) {
      e.preventDefault();
      return;
    }
  };

  return (
    <div className="flex flex-col justify-start">
      <h2 className="text-lg py-3 font-semibold text-gray-800 border-b-2 mb-3">
        Categories
      </h2>
      {categories.length === 0 ? (
        <p className="text-sm text-gray-600">No categories yet.</p>
      ) : (
        categories.map((category) => (
          <Link
            onClick={(e) => handleSelectCategory(e, category)}
            href={`/category/${category.slung}`}
            key={`cat_${category.id}`}
            className={`${
              selectedCat && selectedCat.id == category.id
                ? "bg-gray-300/60 hover:bg-gray-300/60 my-0.5"
                : "hover:bg-primary/10"
            } flex gap-1.5 items-center text-gray-800 no-underline px-3 py-2 rounded-md transition duration-200 ease-in-out`}
          >
            <FaRegCircleDot size={16} />
            <span>{category.name}</span>
          </Link>
        ))
      )}
    </div>
  );
}
