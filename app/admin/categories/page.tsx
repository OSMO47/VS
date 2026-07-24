import { getCategories } from "@/lib/data/categories";
import { deleteCategory } from "@/lib/actions/categories";
import ConfirmForm from "@/components/admin/ConfirmForm";
import NewCategoryForm from "@/components/admin/NewCategoryForm";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-xl">
      <h2 className="text-lg font-semibold">Categories</h2>

      <NewCategoryForm />

      {categories.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
          No categories yet.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-100 rounded-xl border border-zinc-100 dark:divide-zinc-800 dark:border-zinc-800">
          {categories.map((cat) => (
            <li key={cat.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium">{cat.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{cat.slug}</p>
              </div>
              <ConfirmForm
                action={deleteCategory}
                confirmMessage={`Delete category "${cat.name}"? Books in it will become uncategorized.`}
              >
                <input type="hidden" name="id" value={cat.id} />
                <button
                  type="submit"
                  className="text-sm font-medium text-red-600 hover:underline"
                >
                  Delete
                </button>
              </ConfirmForm>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
