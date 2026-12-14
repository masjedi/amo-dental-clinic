<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const CHANGES = [
        'hero' => [
            'en.primaryAction' => ['Book a Consultation', 'Request a visit'],
            'fa.primaryAction' => ['وقت مشاوره', 'درخواست نوبت'],
            'ps.primaryAction' => ['د مشوري وخت وټاکي', 'وخت وغواړئ'],
            'ps.secondaryAction' => ['خد متو نه وګورئ', 'خدمتونه وګورئ'],
            'en.badge' => ['Professional Dental Care in Kunduz', 'Kunduz, Afghanistan'],
            'fa.badge' => ['مراقبت حرفه‌ای دندان در کندز', 'کندز، افغانستان'],
            'ps.badge' => ['په کندز کې مسلکي د غاښونو پاملرنه', 'کندز، افغانستان'],
            'en.featuredLabel' => ['Featured Care', 'Our approach'],
            'en.featuredTitle' => ['Sharifi Dental Experience', 'Care for the whole family'],
            'en.featuredText' => ['Elegant care, modern methods, and patient-centered treatment designed for healthy and confident smiles.', 'From a child’s first visit to restoring a smile, our team helps you understand your options before treatment.'],
            'fa.featuredLabel' => ['خدمات ویژه', 'شیوهٔ کار ما'],
            'fa.featuredTitle' => ['تجربه کلینیک دندان شریفي', 'مراقبت از دندان‌های تمام اعضای خانواده'],
            'fa.featuredText' => ['مراقبت حرفه‌ای، روش‌های مدرن و تداوي مریض محور برای لبخند سالم و با اعتمادبه‌نفس.', 'از نخستین معاینهٔ کودک تا ترمیم دندان، پیش از تداوی گزینه‌های موجود را با شما در میان می‌گذاریم.'],
            'ps.featuredLabel' => ['ځانګړې پاملرنه', 'زموږ تګلاره'],
            'ps.featuredTitle' => ['د شريفي د غاښونو کلینیک تجربه', 'د ټولې کورنۍ د غاښونو پاملرنه'],
            'ps.featuredText' => ['مسلکي پاملرنه، عصري لارې او د ناروغ پر بنسټ درملنه. د سالم او ډاډمني موسکا لپاره.', 'د ماشوم له لومړۍ معاینې تر د غاښونو ترمیم پورې، له درملنې مخکې د شته لارو په اړه درسره خبرې کوو.'],
            'en.stats.0.value' => ['13+', '{count}'],
            'fa.stats.0.value' => ['13+', '{count}'],
            'ps.stats.0.value' => ['13+', '{count}'],
            'en.stats.0.label' => ['Specialized services', 'Treatments'],
            'fa.stats.0.label' => ['خدمات تخصصی', 'خدمت'],
            'ps.stats.0.label' => ['تخصصي خدمتونه', 'خدمتونه'],
            'en.stats.1.value' => ['2', 'Kunduz'],
            'en.stats.1.label' => ['Clinic phone numbers', 'Sherkat Street'],
            'fa.stats.1.value' => ['2', 'کندز'],
            'fa.stats.1.label' => ['شماره تماس کلینیک', 'سرک شرکت'],
            'ps.stats.1.value' => ['2', 'کندز'],
            'ps.stats.1.label' => ['د کلینیک د اړیکې شمېرې', 'د شرکت سړک'],
            'en.stats.2.value' => ['Family', 'All ages'],
            'en.stats.2.label' => ['Friendly care', 'Family dentistry'],
            'fa.stats.2.value' => ['خانوادگی', 'تمام سنین'],
            'fa.stats.2.label' => ['مراقبت دوستانه', 'دندان‌پزشکی خانواده'],
            'ps.stats.2.value' => ['کورنۍ', 'ټول عمرونه'],
            'ps.stats.2.label' => ['دوستانه پاملرنه', 'د کورنۍ د غاښونو ساتنه'],
        ],
        'contact' => [
            'en.description' => ['The clinic card details have been used here so you can later fine-tune the exact map pin or update the email address if needed.', 'Call or message us on WhatsApp to arrange a visit or ask about a treatment.'],
            'fa.description' => ['جزئیات کارت کلینیک در این بخش استفاده شده تا بعداً بتوانید موقعیت دقیق نقشه یا آدرس ایمیل را در صورت نیاز به‌روزرسانی کنید.', 'برای گرفتن نوبت یا پرسش دربارهٔ تداوی، تماس بگیرید یا در واتساپ پیام بفرستید.'],
            'ps.description' => ['د کلینیک معلومات دلته کارول شوي، څو وروسته وکولای شئ دقیق نقشه یا برېښنالیک نوي کړئ.', 'د وخت اخیستلو یا د درملنې په اړه د پوښتنو لپاره زنګ ووهئ یا په واټساپ کې پیغام راولېږئ.'],
            'en.address' => ['Sherkat Street, opposite to 5 Start-Hotel, Above Eadi Zada Pharmacy', 'Sherkat Street, above Eadi Zada Pharmacy, opposite the Five Star Hotel'],
            'fa.address' => ['سرک شرکت، مقابل هوتل ۵ ستاره، بالای دواخانه عیدی‌ زاده', 'سرک شرکت، مقابل هوتل پنج ستاره، بالای دواخانهٔ عیدی‌زاده'],
            'fa.mapLabel' => ['بندر کابل کوچه غرض بیگي شهر کندز، افغانستان', 'کندز، افغانستان'],
            'en.mapNote' => ['This map can be updated with the clinic’s exact coordinates once you share the final pin.', ''],
            'fa.mapNote' => ['ادرس دقیق کلینیک دندان آمو را درین نقشه دنبال کنید', ''],
            'ps.mapNote' => ['د دي نقشي له لاري د آمو کلینیک دقیقه پته تر لاسه کړي.', ''],
            'ps.mapTitle' => ['د پتي څکښت یا نقشه', 'د کلینیک نقشه'],
            'en.title' => ['Visit or contact Sharifi Dental Clinic', 'Visit the clinic'],
            'fa.title' => ['به کلینیک دندان شریفي مراجعه کنید یا تماس بگیرید', 'مراجعه به کلینیک'],
            'ps.title' => ['د شريفي د غاښونو کلینیک ته مراجعه وکړئ یا اړیکه ونیسئ', 'کلینیک ته راشئ'],
        ],
        'branding' => [
            'fa.footerText' => ['یک وبسایت حرفه‌ ای و قابل اعتماد برای کلینیک دندان آمو در کندز، با ظرفیت توسعه به نوبت‌ دهی، محتوای سه زبان و نظرات مریضان.', 'خدمات دندان‌پزشکی برای کودکان و بزرگسالان در کندز، زیر نظر داکتر محمدالله شریفی.'],
            'en.footerText' => ['Sharifi Dental Clinic, led by Dr. Mohammadullah Sharifi, proudly offers exceptional, patient-focused dental care in Kunduz, Afghanistan, with a commitment to modern treatment, comfort, and confident smiles.', 'Dental care for children and adults in Kunduz, led by Dr. Mohammadullah Sharifi.'],
            'ps.footerText' => ['شریفي د غاښونو کلینیک، د ډاکټر محمدالله شریفي تر مشرۍ لاندې، په ویاړ سره په کندز، افغانستان کې لوړ معیار، ناروغ-محوره د غاښونو خدمتونه وړاندې کوي، او د عصري درملنې، هوساینې، او ډاډمنو موسکاوو لپاره ژمن دی.', 'په کندز کې د ډاکټر محمدالله شریفي تر مشرۍ لاندې د ماشومانو او لویانو د غاښونو پاملرنه.'],
            'fa.nav.home' => ['صفحه اصلي', 'صفحه اصلی'],
            'fa.clinicName' => ['کلینیک دندان شریفي', 'کلینیک دندان شریفی'],
            'fa.wordmark' => ['شریفي', 'شریفی'],
            'ps.nav.services' => ['خد متو نه', 'خدمتونه'],
            'ps.nav.contact' => [' اړیکه  ', 'اړیکه'],
        ],
        'about' => [
            'fa.description' => ['کلینیک دندان آمو در کندز تحت مدیریت داکتر محمدالله شریفی فعالیت میکند، و بر تداوي باکیفیت، راحتی مریض، و مراقبت قابل اعتماد با استفاده از روش‌ های مدرن تمرکز دارد.', 'کلینیک دندان شریفی در کندز زیر نظر داکتر محمدالله شریفی فعالیت می‌کند. هدف ما تداوی باکیفیت در محیطی پاک و آرام است.'],
            'en.title' => ['Modern dentistry rooted in trust, hygiene, and comfort', 'Meet your dentist'],
            'fa.title' => ['تداوي مدرن دندان بر اساس اعتماد، صحت و راحتی', 'با داکتر خود آشنا شوید'],
            'ps.title' => ['عصري د غاښونو درملنه چې پر باور، نظافت او آرامۍ ولاړه ده', 'له خپل ډاکټر سره وپېژنئ'],
            'fa.badge' => ['درباره شریفي', 'درباره شریفی'],
        ],
        'services' => [
            'en.title' => ['A more curated way to explore the clinic\'s treatments', 'Find a treatment'],
            'fa.title' => ['روش حرفه‌ ای‌ تر برای مشاهده خدمات کلینیک', 'خدمات دندان‌پزشکی'],
            'ps.title' => ['د کلینیک د خدمتونو د لیدو لپاره یوه لا ښه منظمه لاره', 'د غاښونو درملنه'],
            'en.description' => ['The service wall has been transformed into a guided carousel so patients can focus on one treatment at a time without a long, repetitive scroll.', 'Choose a treatment to see what it involves and request an appointment.'],
            'fa.description' => ['بخش خدمات به یک کاروسل هدایت‌ شده تبدیل شده تا مریضان بتوانند هر بار روی یک خدمت تمرکز کنند، بدون اسکرول طولانی و تکراری.', 'برای آشنایی با هر خدمت و درخواست نوبت، آن را انتخاب کنید.'],
            'ps.description' => ['د خدمتونو برخه په لارښود لرونکي کاروسل بدله شوې څو ناروغان وکولای شي په یو وخت کې پر یوه خدمت تمرکز وکړي.', 'د نورو معلوماتو او وخت اخیستلو لپاره یو خدمت وټاکئ.'],
            'en.featuredText' => ['Precision-led dental care with modern techniques, cleaner finishes, and a calm patient experience.', 'Unsure which treatment you need? Start with a consultation.'],
            'fa.featuredText' => ['مراقبت دندان‌ پزشکی مبتنی بر دقت با تکنیک‌ های مدرن، نتیجه پاک‌تر و تجربه‌ای آرام برای بیمار.', 'نمی‌دانید به کدام تداوی نیاز دارید؟ با مشاوره شروع کنید.'],
            'ps.featuredText' => ['دقیق، عصري او آرامه د غاښونو پاملرنه د پاکو پایلو او ښه ناروغ تجربه سره.', 'نه پوهېږئ کومې درملنې ته اړتیا لرئ؟ په مشوره پیل وکړئ.'],
        ],
    ];

    public function up(): void
    {
        DB::transaction(function (): void {
            foreach (self::CHANGES as $section => $fields) {
                $table = $section === 'hero' ? 'homepage_heroes' : 'homepage_'.$section;
                $query = DB::table($table)->where('id', 1);
                $row = $query->lockForUpdate()->firstOrFail();
                $changes = [];
                foreach (['published', 'draft'] as $version) {
                    $content = json_decode($row->{$version}, true, flags: JSON_THROW_ON_ERROR);
                    $original = $content;
                    if ($section === 'contact') {
                        $content += ['hours' => ['opens' => '08:00', 'closes' => '18:00', 'closedDay' => 5]];
                    }
                    foreach ($fields as $path => [$previous, $replacement]) {
                        $current = data_get($content['copy'], $path);
                        // Only convert the clinic's old service counter, never a custom metric.
                        if ($section === 'hero' && str_contains($path, '.stats.')) {
                            $prefix = substr($path, 0, -5);
                            $value = data_get($original['copy'], $prefix.'value');
                            $allowed = [$fields[$prefix.'value'][0]];
                            if ($prefix === 'en.stats.0.') {
                                $allowed[] = '20+';
                            }
                            if (in_array($value, $allowed, true)
                                && data_get($original['copy'], $prefix.'label') === $fields[$prefix.'label'][0]) {
                                data_set($content['copy'], $path, $replacement);
                            }
                        } elseif ($current === $previous) {
                            data_set($content['copy'], $path, $replacement);
                        }
                    }
                    if ($content !== $original) {
                        $changes[$version] = json_encode($content, JSON_THROW_ON_ERROR);
                    }
                }
                if (! $changes) {
                    continue;
                }

                // Keep unpublished edits separate and invalidate pre-migration edit forms.
                $revision = $row->revision + 1;
                if (isset($changes['published'])) {
                    $changes['published_revision'] = $revision;
                    DB::table('homepage_history')->insert([
                        'section' => $section, 'revision' => $revision, 'event' => 'publish',
                        'snapshot' => $changes['published'], 'recorded_at' => now(),
                        'actor_name' => 'Clinic content update',
                    ]);
                    if ($row->revision !== $row->published_revision) {
                        $revision++;
                    }
                }
                $query->update($changes + ['revision' => $revision]);
            }
        });
    }

    public function down(): void
    {
        // Earlier content remains available via publication history. Never overwrite later staff edits.
    }
};
