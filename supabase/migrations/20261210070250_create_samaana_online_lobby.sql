/*
# Create the Samaana public online lobby

1. New Tables
- `game_messages`
- `id` (uuid, generated primary key)
- `player_name` (text, public display name)
- `message` (text, public chat message)
- `created_at` (timestamptz, creation time)

2. Security
- Enable row level security on `game_messages`.
- Allow the no-sign-in game to read and post public lobby messages through the anon key.
- Keep message text bounded at the database boundary.
- Provide separate CRUD policies as required by the app database rules.
- Grant only SELECT and INSERT to the browser roles because the game never edits or deletes chat messages.

3. Important Notes
- This is intentionally a shared, single-lobby table; it does not contain private player records.
- Live player positions use Supabase Realtime presence and broadcasts, while chat history is durable here.
*/

CREATE TABLE IF NOT EXISTS public.game_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL CHECK (char_length(player_name) BETWEEN 1 AND 32),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 240),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.game_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.game_messages TO anon, authenticated;

DROP POLICY IF EXISTS "Public players can read lobby messages" ON public.game_messages;
CREATE POLICY "Public players can read lobby messages"
ON public.game_messages FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public players can post lobby messages" ON public.game_messages;
CREATE POLICY "Public players can post lobby messages"
ON public.game_messages FOR INSERT
TO anon, authenticated
WITH CHECK (char_length(player_name) BETWEEN 1 AND 32 AND char_length(message) BETWEEN 1 AND 240);

DROP POLICY IF EXISTS "Public lobby messages cannot be edited" ON public.game_messages;
CREATE POLICY "Public lobby messages cannot be edited"
ON public.game_messages FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public lobby messages cannot be deleted" ON public.game_messages;
CREATE POLICY "Public lobby messages cannot be deleted"
ON public.game_messages FOR DELETE
TO anon, authenticated
USING (false);

CREATE INDEX IF NOT EXISTS game_messages_created_at_idx ON public.game_messages (created_at DESC);
