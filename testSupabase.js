
import { supabase } from "./supabaseClient.js";

async function testConnection() {
  const { data, error } = await supabase
    .from("test_connection")
    .select("*");

  if (error) {
    console.log("Supabase response:", error.message);
  } else {
    console.log("Supabase connected!", data);
  }
}

testConnection();
