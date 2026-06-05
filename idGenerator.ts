import { supabase } from "../lib/supabase";

export async function generateRequestId(type: "return" | "exchange"): Promise<string> {
  const table = type === "return" ? "return_requests" : "exchange_requests";
  
  // Get the last request
  const { data } = await supabase
    .from(table)
    .select("request_id")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  let nextId = 1001;

  if (data && data.request_id) {
    const lastId = parseInt(data.request_id.split("-")[1]);
    if (!isNaN(lastId)) {
      nextId = lastId + 1;
    }
  }

  return `${type === "return" ? "R" : "E"}-${nextId}`;
}
