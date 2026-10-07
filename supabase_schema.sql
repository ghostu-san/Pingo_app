-- ============================================================
-- Pingo – Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  display_name  text not null,
  username      text unique,
  avatar_url    text,
  status        text default 'offline',
  bio           text,
  accent_color  text default '#FFD700',
  is_online     boolean default false,
  last_seen     timestamptz default now(),
  created_at    timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Anyone can view profiles"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto-create a profile row whenever a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    split_part(new.email, '@', 1)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. CHATS
create table if not exists public.chats (
  id          uuid primary key default gen_random_uuid(),
  type        text not null default 'direct' check (type in ('direct','group')),
  name        text,
  avatar_url  text,
  created_by  uuid references public.profiles(id),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table public.chats enable row level security;


-- 3. CHAT MEMBERS (must exist before chat policies reference it)
create table if not exists public.chat_members (
  chat_id    uuid references public.chats(id) on delete cascade,
  user_id    uuid references public.profiles(id) on delete cascade,
  joined_at  timestamptz default now(),
  primary key (chat_id, user_id)
);

alter table public.chat_members enable row level security;

-- Chat policies
create policy "Members can view their chats"
  on public.chats for select using (
    exists (
      select 1 from public.chat_members
      where chat_members.chat_id = chats.id
        and chat_members.user_id = auth.uid()
    )
  );

create policy "Authenticated users can create chats"
  on public.chats for insert with check (auth.uid() = created_by);

-- Chat member policies
create policy "Members can view chat members"
  on public.chat_members for select using (
    exists (
      select 1 from public.chat_members cm
      where cm.chat_id = chat_members.chat_id
        and cm.user_id = auth.uid()
    )
  );

create policy "Authenticated can insert members"
  on public.chat_members for insert with check (true);


-- 4. MESSAGES
create table if not exists public.messages (
  id                  uuid primary key default gen_random_uuid(),
  chat_id             uuid references public.chats(id) on delete cascade not null,
  sender_id           uuid references public.profiles(id) not null,
  text                text,
  type                text not null default 'text'
                        check (type in ('text','image','voice','file','location','sticker')),
  status              text default 'sent'
                        check (status in ('sending','sent','delivered','read')),
  attachment          jsonb,
  reactions           jsonb default '[]',
  reply_to_message_id uuid references public.messages(id),
  is_pinned           boolean default false,
  created_at          timestamptz default now()
);

alter table public.messages enable row level security;

create policy "Members can read messages"
  on public.messages for select using (
    exists (
      select 1 from public.chat_members
      where chat_members.chat_id = messages.chat_id
        and chat_members.user_id = auth.uid()
    )
  );

create policy "Members can send messages"
  on public.messages for insert with check (
    sender_id = auth.uid() and
    exists (
      select 1 from public.chat_members
      where chat_members.chat_id = messages.chat_id
        and chat_members.user_id = auth.uid()
    )
  );

create policy "Senders can update own messages"
  on public.messages for update using (sender_id = auth.uid());


-- 5. ENABLE REALTIME
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.chats;
alter publication supabase_realtime add table public.profiles;
