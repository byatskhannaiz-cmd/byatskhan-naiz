# AI багш — нэвтрүүлэх заавар

Энэ функц апп дотор бэлэн боловч нуугдмал. Энгийн хэрэглэгч `ai_teacher_enabled` асах хүртэл харахгүй.

Одоогоор production дээр function deploy хийгээгүй, secret тохируулаагүй, migration ажиллуулаагүй. OpenAI түлхүүр хараахан байхгүй.

## 1. Migration

Supabase SQL editor эсвэл CLI-ээр ажиллуулна. Production руу энэ PR автоматаар хэрэглэхгүй.

Файл: `supabase/migrations/20270101060000_ai_teacher.sql`

Энэ нь:

- `ai_teacher_usage` — өдрийн тоо, хугацаа, token. Ярианы текст байхгүй.
- `ai_teacher_rate` — төхөөрөмж бүрийн хүсэлтийн хязгаар.
- `ai_teacher_reports` — мэдээлсэн нэг хариулт.
- админ RPC: `admin_list_ai_reports`, `admin_mark_ai_report`.

`get_payment_info()` аль хэдийн `payment_info` JSON-ийг бүтнээр буцаадаг. `ai_teacher_enabled` байхгүй бол унтраалттай.

## 2. Edge Function

```bash
supabase functions deploy ai-teacher --project-ref cialgqnavjtxowxtlvhf --no-verify-jwt
```

`supabase/config.toml` дотор `verify_jwt = false` гэж бичсэн. Апп anon/publishable түлхүүрээр дуудна. Function өөрөө түлхүүрийг шалгана.

## 3. Secrets

Supabase dashboard → Edge Functions → Secrets:

- `OPENAI_API_KEY` — OpenAI түлхүүр. Апп, repo, GitHub Pages дээр бүү тавь.
- `OPENAI_MODEL` — анхдагч `gpt-6-luna`. Хямд, одоогийн текст загвар.
- `AI_TEACHER_ALLOWED_ORIGINS` — шаардлагатай бол нэмэлт origin. Үндсэн origin: `https://byatskhannaiz-cmd.github.io`.

Function эдгээрийг уншина:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` эсвэл `SUPABASE_SECRET_KEYS`
- `SUPABASE_ANON_KEY` эсвэл `SUPABASE_PUBLISHABLE_KEYS`

Түлхүүр байхгүй эсвэл function deploy хийгдээгүй бол апп «AI багш одоогоор бэлэн биш байна» гэж харуулна.

## 4. Урьдчилан үзэх

Админ хуудас: `?admin=1`

Урьдчилан үзэх: `?preview=ai`

`ai_teacher_enabled` унтраалттай үед `?preview=ai` жинхэнэ AI дуудна. Эхлээд админ нууц үг асууна. Нууц үг буруу бол сервер `disabled` буцаана. Хүүхдүүд товчийг харахгүй.

Энэ туршилтад нэмэлт migration хэрэгтэй: `supabase/migrations/20270101170000_ai_teacher_owner_preview.sql`. Дараа нь `ai-teacher` function-ийг дахин deploy хийнэ.

`&shot=` горим зураг авахад хуучин жишээ хариултыг үлдээнэ. Дэлгэцийн зураг:

- `?preview=ai&shot=consent`
- `?preview=ai&shot=topics`
- `?preview=ai&shot=talk`
- `?preview=ai&shot=limit`

## 5. Нээх өдөр

1. Migration ажиллуул.
2. Function deploy хий.
3. `OPENAI_API_KEY` болон `OPENAI_MODEL=gpt-6-luna` тохируул.
4. `docs/privacy-ai-draft.md` дахь хэсгийг `privacy.html` руу нэмээд огноог шинэчил.
5. Админ дээр «AI багш асаах»-ыг чагтлаад хадгал.
6. 3-р ангийн англи цэсэнд «AI багштай ярих» гарч ирэхийг шалга.

Өдрийн хязгаарыг админ дээр `ai_teacher_daily_minutes`-ээр солино. Анхдагч 20 минут.

## Зардал

Загвар: `gpt-6-luna`. OpenAI-ийн 2027 оны 1-р сарын үнэ: 1 сая input token = $0.10, 1 сая output token = $0.50.

Энэ дизайнаар нэг минутад ойролцоогоор 2 ээлж, ээлж бүрт ~900 input + 40 output token. Нэг минутад ~1800 input + 80 output token.

20 минут × 30 хоног = 600 минут. Нэг хүүхэд сард ойролцоогоор $0.14. Reasoning-ийг `none` болгосон тул нэмэлт reasoning token гарахгүй. Moderation үнэгүй.
