import { supabase } from "@/lib/supabase";

export default async function TestPage() {
  const { data, error } = await supabase
    .from("pengumuman")
    .select("*");

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold">
        Test Supabase
      </h1>

      <pre>
        {JSON.stringify(
          { data, error },
          null,
          2
        )}
      </pre>
    </div>
  );
}