-- 0007_agent_bio.sql — broaden the agent bio beyond two cities (not city-restricted).
update agent_profile set bio = '{
  "tr":"Türkiye genelinde uluslararası yatirimcilari seçkin konut, arsa ve yatirimlarla buluşturan lüks gayrimenkul danismani.",
  "en":"Luxury property consultant pairing international investors with exceptional homes, land and investments across Türkiye.",
  "ar":"مستشار عقارات فاخرة يربط المستثمرين الدوليين بأرقى المنازل والأراضي والاستثمارات في جميع أنحاء تركيا.",
  "ru":"Консультант по элитной недвижимости, подбирающий первоклассные дома, землю и инвестиции по всей Турции для международных инвесторов."
}'::jsonb;
