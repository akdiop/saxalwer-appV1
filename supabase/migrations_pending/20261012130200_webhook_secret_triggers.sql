drop trigger if exists contact_resend on public.contact_messages;
create trigger contact_resend after insert on public.contact_messages
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyYm1zcXNxeWVmYW14bWZic296Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1MzEyMzYsImV4cCI6MjA4ODEwNzIzNn0.QmWWXu14OVujGSe5WKB6YPWW33FwBOM4ZUbbYGA1xnY","x-saxalwer-webhook-secret":"77hojznnnHHV998826hhqoonvvccJOpann96nndoapqmdnnj"}',
    '{}', '5000');

drop trigger if exists newsletter_resend on public.newsletter_subscriptions;
create trigger newsletter_resend after insert on public.newsletter_subscriptions
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyYm1zcXNxeWVmYW14bWZic296Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1MzEyMzYsImV4cCI6MjA4ODEwNzIzNn0.QmWWXu14OVujGSe5WKB6YPWW33FwBOM4ZUbbYGA1xnY","x-saxalwer-webhook-secret":"77hojznnnHHV998826hhqoonvvccJOpann96nndoapqmdnnj"}',
    '{}', '5000');

drop trigger if exists participation_resend on public.participation_requests;
create trigger participation_resend after insert on public.participation_requests
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyYm1zcXNxeWVmYW14bWZic296Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1MzEyMzYsImV4cCI6MjA4ODEwNzIzNn0.QmWWXu14OVujGSe5WKB6YPWW33FwBOM4ZUbbYGA1xnY","x-saxalwer-webhook-secret":"77hojznnnHHV998826hhqoonvvccJOpann96nndoapqmdnnj"}',
    '{}', '5000');

drop trigger if exists partner_resend on public.partner_requests;
create trigger partner_resend after insert on public.partner_requests
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyYm1zcXNxeWVmYW14bWZic296Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI1MzEyMzYsImV4cCI6MjA4ODEwNzIzNn0.QmWWXu14OVujGSe5WKB6YPWW33FwBOM4ZUbbYGA1xnY","x-saxalwer-webhook-secret":"77hojznnnHHV998826hhqoonvvccJOpann96nndoapqmdnnj"}',
    '{}', '5000');
