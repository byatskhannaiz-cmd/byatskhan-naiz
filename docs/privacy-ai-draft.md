# AI багш — нууцлалын бодлогын ноорог

Энэ файл нь ноорог. Амьд `privacy.html` хуудсыг одоогоор өөрчлөөгүй, учир нь AI багш нуугдмал бөгөөд `ai_teacher_enabled` асах хүртэл энгийн хэрэглэгчид харагдахгүй. Асаах өдөр доорх хэсгийг нууцлалын бодлогод нэмж, огноог шинэчилнэ.

## Монгол

### AI багш

3–5-р ангийн англи хэлний «AI багш» нээгдсэн үед хүүхэд англиар ярьж болно. Энэ бол компьютер програм. Жинхэнэ багш биш.

Хүүхдийн хэлсэн үгийг төхөөрөмжийн хөтөч (Web Speech API) текст болгоно. Дуу бичлэгийг манай сервер рүү илгээхгүй, хадгалахгүй. Хэрэв төхөөрөмж дуу танихгүй бол хүүхэд том товч эсвэл бичгээр хариулна.

Текст хариулт авахын тулд хүүхдийн хэлсэн богино өгүүлбэр, сонгосон сэдэв, анги, сүүлийн хэдэн ээлжийн яриаг Supabase Edge Function дамжуулан OpenAI үйлчилгээ рүү илгээнэ. OpenAI түлхүүр зөвхөн сервер дээр байна. Апп дотор түлхүүр байхгүй.

Бид ярианы текстийг хадгалахгүй. Зардал, өдрийн хязгаарыг тооцохын тулд огноо, төхөөрөмж эсвэл эрхийн код, хүсэлтийн тоо, ашигласан token-ы тоог л хадгална.

Хүүхэд эсвэл эцэг эх «Буруу хариулт мэдээлэх» товчийг дарвал зөвхөн тэр нэг хариултын текст, шалтгаан, анги, сэдэв хадгалагдана. Үүнийг админ шалгана.

Эцэг эх анх удаа ашиглахын өмнө зөвшөөрөл өгнө. Зөвшөөрөл тухайн төхөөрөмж дээр, хүүхэд тус бүрээр хадгалагдана.

Нэг хүүхэд өдөрт хязгаартай хугацаанд ярина. Анхдагч хязгаар 20 минут. Хязгаарыг сервер шалгана.

## English

### AI teacher

When the English “AI teacher” for grades 3–5 is turned on, a child can practise short spoken English. It is a computer program, not a real person.

The browser on the device turns the child’s speech into text with the Web Speech API. Audio is not sent to our servers and is not stored. If speech recognition is unavailable, the child can tap a suggested answer or type.

To get a text reply, the short sentence, the chosen topic, the grade, and the last few turns are sent through a Supabase Edge Function to OpenAI. The OpenAI key stays on the server. It is not in the app.

We do not store conversation text. For cost tracking and the daily limit we store only the date, the device or access-code identity, the number of requests, and token counts.

If a child or parent taps “Report a bad reply”, we store that one reply, the reason, the grade, and the topic so an admin can review it.

A parent gives consent before first use. Consent is stored on the device for each child.

Each child has a daily time limit. The default is 20 minutes. The server enforces the limit.
