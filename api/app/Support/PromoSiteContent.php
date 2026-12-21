<?php

namespace App\Support;

class PromoSiteContent
{
    /**
     * Default promo texts copied from the «Будинок Тканини» site.
     *
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'seo' => [
                'title' => 'Будинок Тканини — тканини та фурнітура у Дніпрі',
                'description' => 'Будинок Тканини — сімейний магазин тканин та швейної фурнітури у Дніпрі. Підбір тканин і фурнітури, мінімальне замовлення від 50 см, відправлення Новою Поштою по всій Україні.',
                'og_title' => 'Будинок Тканини — тканини та фурнітура',
                'og_description' => 'Сімейний магазин тканин у Дніпрі. Відріз від 50 см, доставка Новою Поштою.',
            ],
            'brand' => [
                'name' => 'Будинок Тканини',
                'subtitle' => 'тканини · фурнітура',
                'mark' => 'Б',
                'logo_aria' => 'Будинок Тканини — на початок',
            ],
            'nav' => [
                'about' => 'Про нас',
                'catalog' => 'Асортимент',
                'order' => 'Як замовити',
                'delivery' => 'Доставка',
                'contacts' => 'Контакти',
                'skip' => 'Перейти до змісту',
                'menu_open' => 'Відкрити меню',
                'menu_close' => 'Закрити меню',
                'main_aria' => 'Головна навігація',
                'footer_aria' => 'Навігація у підвалі',
            ],
            'phone' => [
                'display' => '050 598 96 70',
                'tel' => '+380505989670',
                'call' => 'Зателефонувати',
                'fab_aria' => 'Зателефонувати: 050 598 96 70',
            ],
            'hero' => [
                'eyebrow' => 'Сімейний магазин тканин · Дніпро',
                'title_before' => 'Тканини, з яких ',
                'title_em' => 'починається',
                'title_after' => ' ваша історія',
                'lead' => 'Вишукані полотна та добірна фурнітура для суконь, костюмів і затишного дому. Допоможемо підібрати все в один тон — і відріжемо рівно стільки, скільки потрібно.',
                'cta_catalog' => 'Переглянути асортимент',
                'cta_call' => 'Зателефонувати',
                'facts' => [
                    ['strong' => 'від 50 см', 'span' => 'мінімальне замовлення'],
                    ['strong' => 'Нова Пошта', 'span' => 'по всій Україні'],
                    ['strong' => 'Підбір', 'span' => 'тканин та фурнітури'],
                ],
                'badge_num' => '50',
                'badge_text' => 'см — мінімальний відріз',
            ],
            'ticker' => ['Шовк', 'Льон', 'Вовна', 'Оксамит', 'Мереживо', 'Атлас', 'Бавовна', 'Ґудзики', 'Блискавки', 'Нитки'],
            'about' => [
                'eyebrow' => 'Про нас',
                'title' => 'Сімейна справа, у якій тканину обирають серцем',
                'paragraphs' => [
                    '«Будинок Тканини» — це сімейний бізнес. Ми самі відбираємо кожен рулон: дивимось, як полотно лягає, як тримає форму, як грає на світлі. Тому на наших полицях — лише ті тканини, з якими хочеться працювати.',
                    'Ви розповідаєте про задум — ми радимо тканину, підкладку, нитки й фурнітуру до неї. Без поспіху, уважно, так, як радили б близькій людині.',
                ],
                'checks' => [
                    'Особистий підбір тканини під ваш виріб',
                    'Фурнітура в тон — одразу, в одному замовленні',
                    'Чесна порада щодо складу, догляду та витрат',
                ],
                'stamp' => 'СІМЕЙНИЙ БІЗНЕС · БУДИНОК ТКАНИНИ · ',
            ],
            'features' => [
                'eyebrow' => 'Чому обирають нас',
                'title' => 'Увага до деталей — у кожному відрізі',
                'items' => [
                    ['title' => 'Сімейний бізнес', 'text' => 'За кожним замовленням — справжні люди, які відповідають за якість власним іменем.'],
                    ['title' => 'Відправлення Новою Поштою', 'text' => 'Дбайливо пакуємо та надсилаємо замовлення у будь-яке місто України.'],
                    ['title' => 'Підбір тканин та фурнітури', 'text' => 'Порадимо полотно під модель, а до нього — ґудзики, блискавки й нитки в тон.'],
                    ['title' => 'Замовлення від 50 см', 'text' => 'Відріжемо саме стільки, скільки потрібно — навіть для невеликого виробу.'],
                ],
            ],
            'catalog' => [
                'eyebrow' => 'Асортимент',
                'title' => 'Усе для шиття — під одним дахом',
                'lead' => 'Обирайте напрям, а ми надішлемо фото й відео тканин у наявності та допоможемо з вибором.',
                'tabs_aria' => 'Категорії асортименту',
                'tab_fabrics' => 'Тканини',
                'tab_trims' => 'Фурнітура',
                'fabrics' => [
                    ['swatch' => 't-wool', 'title' => 'Костюмні та пальтові', 'text' => 'Вовна, твід, кашемір — благородні полотна, що тримають силует.'],
                    ['swatch' => 't-silk', 'title' => 'Шовк та атлас', 'text' => 'Плинні тканини з м’яким блиском для суконь, блуз і білизни.'],
                    ['swatch' => 't-linen', 'title' => 'Льон та бавовна', 'text' => 'Натуральні, дихаючі тканини для одягу та домашнього текстилю.'],
                    ['swatch' => 't-velvet', 'title' => 'Оксамит та велюр', 'text' => 'Глибокий колір і розкішна фактура для вечірніх образів та декору.'],
                    ['swatch' => 't-lace', 'title' => 'Мереживо та гіпюр', 'text' => 'Витончені візерунки для весільних і святкових суконь.'],
                    ['swatch' => 't-jacquard', 'title' => 'Жакард та підкладка', 'text' => 'Виразні фактурні полотна і підкладкові тканини до них.'],
                ],
                'trims' => [
                    ['swatch' => 't-buttons', 'title' => 'Ґудзики', 'text' => 'Від класичних до декоративних — підберемо під тканину й модель.'],
                    ['swatch' => 't-zip', 'title' => 'Блискавки', 'text' => 'Потайні, металеві, спіральні — потрібної довжини та відтінку.'],
                    ['swatch' => 't-thread', 'title' => 'Нитки', 'text' => 'Міцні швейні нитки точно в тон обраній тканині.'],
                    ['swatch' => 't-ribbon', 'title' => 'Тасьма та стрічки', 'text' => 'Оздоблювальна тасьма, атласні й репсові стрічки, косі бейки.'],
                    ['swatch' => 't-interfacing', 'title' => 'Клейові матеріали', 'text' => 'Дублерин і флізелін, щоб виріб тримав форму.'],
                    ['swatch' => 't-notions', 'title' => 'Швейні дрібниці', 'text' => 'Гачки, кнопки, резинки та інше приладдя для роботи.'],
                ],
                'note_before' => 'Не знайшли потрібного? ',
                'note_link' => 'Зателефонуйте',
                'note_after' => ' — розповімо, що є в наявності саме зараз.',
            ],
            'order' => [
                'eyebrow' => 'Як замовити',
                'title' => 'Чотири прості кроки до вашої тканини',
                'steps' => [
                    ['num' => '01', 'title' => 'Зв’яжіться з нами', 'text' => 'Зателефонуйте та розкажіть, що плануєте шити і яку тканину шукаєте.'],
                    ['num' => '02', 'title' => 'Підберемо разом', 'text' => 'Порадимо тканину й фурнітуру до неї, підкажемо, скільки потрібно на виріб.'],
                    ['num' => '03', 'title' => 'Відріжемо потрібне', 'text' => 'Будь-який метраж від 50 см — акуратно відміряємо і дбайливо запакуємо.'],
                    ['num' => '04', 'title' => 'Надішлемо Новою Поштою', 'text' => 'Відправимо замовлення у ваше відділення чи поштомат по всій Україні.'],
                ],
            ],
            'delivery' => [
                'eyebrow' => 'Доставка та замовлення',
                'title' => 'Ваша тканина приїде туди, де ви на неї чекаєте',
                'lead' => 'Працюємо з замовленнями з усієї України. А якщо ви у Дніпрі — завітайте до нас, щоб торкнутися тканин наживо.',
                'cta' => 'Оформити замовлення',
                'items' => [
                    ['dt' => 'Доставка', 'dd' => 'Новою Поштою по всій Україні'],
                    ['dt' => 'Мінімальне замовлення', 'dd' => 'від 50 см тканини'],
                    ['dt' => 'Онлайн-замовлення', 'dd' => 'Понеділок — субота. Неділя — онлайн-вихідний'],
                    ['dt' => 'Самовивіз', 'dd' => 'Дніпро, проспект Дмитра Яворницького, 100'],
                ],
            ],
            'faq' => [
                'eyebrow' => 'Питання та відповіді',
                'title' => 'Коротко про важливе',
                'items' => [
                    ['q' => 'Яке мінімальне замовлення?', 'a' => 'Мінімальний відріз — 50 см. Цього достатньо, щоб спробувати тканину в роботі або пошити невеликий виріб.'],
                    ['q' => 'Чи допоможете підібрати фурнітуру до тканини?', 'a' => 'Так, це наша улюблена частина роботи. Підберемо ґудзики, блискавку, нитки й оздоблення в тон — і надішлемо все разом.'],
                    ['q' => 'Як ви доставляєте замовлення?', 'a' => 'Відправляємо Новою Поштою по всій Україні. У Дніпрі замовлення можна забрати в магазині на проспекті Дмитра Яворницького, 100.'],
                    ['q' => 'Коли ви на зв’язку?', 'a' => 'Неділя — наш онлайн-вихідний: цього дня ми не обробляємо онлайн-замовлення. На всі звернення відповімо в понеділок.'],
                ],
            ],
            'contacts' => [
                'eyebrow' => 'Контакти',
                'title' => 'Завітайте або зателефонуйте',
                'status_open' => 'Сьогодні приймаємо онлайн-замовлення',
                'status_off' => 'Сьогодні онлайн-вихідний — відповімо в понеділок',
                'phone_label' => 'Телефон',
                'address_label' => 'Адреса',
                'address' => "проспект Дмитра Яворницького, 100\nДніпро, 49000",
                'hours_label' => 'Онлайн-замовлення',
                'hours' => "Понеділок — субота\nНеділя — онлайн-вихідний",
                'call' => 'Зателефонувати',
                'route' => 'Прокласти маршрут',
                'maps_url' => 'https://www.google.com/maps/search/?api=1&query=%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82+%D0%94%D0%BC%D0%B8%D1%82%D1%80%D0%B0+%D0%AF%D0%B2%D0%BE%D1%80%D0%BD%D0%B8%D1%86%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE+100+%D0%94%D0%BD%D1%96%D0%BF%D1%80%D0%BE',
                'maps_embed' => 'https://www.google.com/maps?q=%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82+%D0%94%D0%BC%D0%B8%D1%82%D1%80%D0%B0+%D0%AF%D0%B2%D0%BE%D1%80%D0%BD%D0%B8%D1%86%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE+100+%D0%94%D0%BD%D1%96%D0%BF%D1%80%D0%BE&hl=uk&z=16&output=embed',
                'maps_title' => 'Будинок Тканини на мапі — проспект Дмитра Яворницького, 100, Дніпро',
            ],
            'footer' => [
                'tag' => 'Сімейний магазин тканин та фурнітури',
                'address' => 'пр. Дмитра Яворницького, 100, Дніпро',
                'rights' => 'Усі права захищено.',
                'top' => 'Нагору ↑',
            ],
            'stubs' => [
                'soon' => 'Незабаром',
                'soon_lead' => 'Цей розділ уже закладений у маршрутах і зʼявиться наступним екраном.',
                'home' => 'На початок',
                'not_found_title' => 'Сторінку не знайдено',
                'not_found_lead' => 'Такого маршруту поки немає. Поверніться на початок.',
                'catalog' => 'Асортимент',
                'delivery' => 'Доставка',
                'contacts' => 'Контакти',
            ],
        ];
    }

    /**
     * Merge stored content over defaults so newly added keys still render.
     *
     * @param  array<string, mixed>|null  $content
     * @return array<string, mixed>
     */
    public static function merge(?array $content): array
    {
        return self::mergeNode(self::defaults(), $content ?? []);
    }

    /**
     * Keep only the known schema and coerce values to the default types.
     *
     * @param  array<string, mixed>  $content
     * @return array<string, mixed>
     */
    public static function sanitize(array $content): array
    {
        return self::sanitizeNode(self::defaults(), $content);
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<string, mixed>  $content
     * @return array<string, mixed>
     */
    private static function mergeNode(array $defaults, array $content): array
    {
        $merged = $defaults;

        foreach ($defaults as $key => $defaultValue) {
            if (! array_key_exists($key, $content)) {
                continue;
            }

            $merged[$key] = self::mergeValue($defaultValue, $content[$key]);
        }

        return $merged;
    }

    private static function mergeValue(mixed $defaultValue, mixed $value): mixed
    {
        if (is_string($defaultValue)) {
            return is_string($value) ? $value : $defaultValue;
        }

        if (! is_array($defaultValue) || ! is_array($value)) {
            return $defaultValue;
        }

        if (array_is_list($defaultValue)) {
            return self::mergeList($defaultValue, $value);
        }

        return self::mergeNode($defaultValue, $value);
    }

    /**
     * @param  list<mixed>  $defaults
     * @param  array<mixed>  $value
     * @return list<mixed>
     */
    private static function mergeList(array $defaults, array $value): array
    {
        if ($value === []) {
            return [];
        }

        $sample = $defaults[0] ?? '';
        $merged = [];

        foreach (array_values($value) as $item) {
            $merged[] = self::mergeValue($sample, $item);
        }

        return $merged;
    }

    /**
     * @param  array<string, mixed>  $schema
     * @param  array<string, mixed>  $content
     * @return array<string, mixed>
     */
    private static function sanitizeNode(array $schema, array $content): array
    {
        $clean = [];

        foreach ($schema as $key => $sample) {
            $clean[$key] = array_key_exists($key, $content)
                ? self::sanitizeValue($sample, $content[$key])
                : $sample;
        }

        return $clean;
    }

    private static function sanitizeValue(mixed $sample, mixed $value): mixed
    {
        if (is_string($sample)) {
            return is_scalar($value) ? trim((string) $value) : $sample;
        }

        if (! is_array($sample) || ! is_array($value)) {
            return $sample;
        }

        if (array_is_list($sample)) {
            $itemSample = $sample[0] ?? '';
            $items = [];

            foreach (array_values($value) as $item) {
                $items[] = self::sanitizeValue($itemSample, $item);
            }

            return $items;
        }

        return self::sanitizeNode($sample, $value);
    }
}
