import re
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/chat", tags=["Chat"])

MENU = [
    {"name": "Mohinga (မုန့်ဟင်းခါး)", "category": "Burmese Foods", "price": 3000},
    {"name": "Shan Noodles (ရှမ်းခေါက်ဆွဲ)", "category": "Burmese Foods", "price": 3500},
    {"name": "Tea Leaf Salad (လက်ဖက်သုတ်)", "category": "Burmese Foods", "price": 3000},
    {"name": "Nan Gyi Thoke (နန်းကြီးသုတ်)", "category": "Burmese Foods", "price": 4000},
    {"name": "Ohn No Khao Swe (အုန်းနို့ခေါက်ဆွဲ)", "category": "Burmese Foods", "price": 3500},
    {"name": "Burger (ဘာဂါ)", "category": "Snacks", "price": 6000},
    {"name": "Pizza (ပီဇာ)", "category": "Snacks", "price": 5000},
    {"name": "Fried Potato (အာလူးချောင်းကြော်)", "category": "Snacks", "price": 3000},
    {"name": "Chocolate Cake (ချောကလက်ကိတ်)", "category": "Snacks", "price": 3500},
    {"name": "Strawberry Cake (စတော်ဘယ်ရီကိတ်)", "category": "Snacks", "price": 3500},
    {"name": "Coffee (ကော်ဖီ)", "category": "Drink", "price": 3000},
    {"name": "Milk Tea (လက်ဖက်ရည်)", "category": "Drink", "price": 4000},
    {"name": "Strawberry Juice (စတော်ဘယ်ရီဖျော်ရည်)", "category": "Drink", "price": 3000},
    {"name": "Orange Juice (လိမ္မော်ဖျော်ရည်)", "category": "Drink", "price": 3000},
    {"name": "Water (ရေ)", "category": "Drink", "price": 3000},
]

CATEGORY_TERMS = {
    "Drink": (
        "drink",
        "beverage",
        "juice",
        "coffee",
        "tea",
        "သောက်",
        "ဖျော်ရည်",
        "ကော်ဖီ",
        "လက်ဖက်ရည်",
        "ရေ",
    ),
    "Snacks": (
        "snack",
        "dessert",
        "cake",
        "pizza",
        "burger",
        "potato",
        "မုန့်",
        "ကိတ်",
        "ပီဇာ",
        "ဘာဂါ",
    ),
    "Burmese Foods": (
        "burmese",
        "noodle",
        "mohinga",
        "salad",
        "မြန်မာ",
        "မုန့်ဟင်းခါး",
        "ရှမ်း",
        "ခေါက်ဆွဲ",
        "ထမင်း",
    ),
}
RECOMMEND_TERMS = (
    "recommend",
    "suggest",
    "choose",
    "what should",
    "ကြိုက်",
    "အကြံပြု",
    "ရွေးပေး",
    "ဘာစား",
    "ဘာသောက်",
)
MENU_TERMS = ("show menu", "menu list", "what do you have", "စာရင်း", "မီနူး", "ဘာတွေရှိ")
HOUR_TERMS = ("open", "hours", "closing", "ဖွင့်ချိန်", "ပိတ်ချိန်", "ဘယ်အချိန်")
NO_SPICY_TERMS = (
    "don't like spicy",
    "do not like spicy",
    "not spicy",
    "no spicy",
    "မစပ်",
    "စပ်တာမကြိုက်",
    "အစပ်မစား",
)
NO_SWEET_TERMS = ("not sweet", "don't like sweet", "less sweet", "အချိုမကြိုက်", "မချို")
SEAFOOD_TERMS = ("prawn", "shrimp", "seafood", "ပုစွန်", "ပင်လယ်စာ")


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=12)


class ChatResponse(BaseModel):
    reply: str


def _has_term(text: str, terms: tuple[str, ...]) -> bool:
    return any(term in text for term in terms)


def _category_scores(text: str) -> dict[str, int]:
    return {
        category: sum(text.count(term) for term in terms)
        for category, terms in CATEGORY_TERMS.items()
    }


def _format_item(item: dict[str, str | int]) -> str:
    return f"{item['name']} — {item['price']:,} MMK"


def _menu_reply(burmese: bool) -> str:
    groups = []
    for category in ("Burmese Foods", "Snacks", "Drink"):
        entries = [item for item in MENU if item["category"] == category]
        groups.append(
            f"{category}: " + ", ".join(_format_item(item) for item in entries)
        )
    if burmese:
        return "နမူနာ menu နဲ့ ဈေးနှုန်းတွေ (MMK) —\n" + "\n".join(groups)
    return "Here is the sample menu and pricing (MMK):\n" + "\n".join(groups)


def _recommend_reply(context: str, burmese: bool) -> str:
    scores = _category_scores(context)
    preferred_category = max(scores, key=scores.get)
    if scores[preferred_category] == 0:
        preferred_category = "Burmese Foods"

    budget_match = re.search(
        r"(?:under|below|within|budget|အောက်|အများဆုံး)\s*(\d[\d,]*)", context
    )
    budget = int(budget_match.group(1).replace(",", "")) if budget_match else None
    if "cheap" in context or "affordable" in context or "စျေးသက်သာ" in context:
        budget = min(budget or 4000, 4000)

    candidates = [item for item in MENU if item["category"] == preferred_category]
    if budget is not None:
        affordable = [item for item in candidates if item["price"] <= budget]
        if affordable:
            candidates = affordable
        elif burmese:
            return (
                f"{preferred_category} ထဲမှာ {budget:,} MMK အောက် item မရှိသေးပါ။ "
                "ဈေးနှုန်းနည်းတဲ့ category တစ်ခုကို ရွေးပေးရမလား?"
            )
        else:
            return (
                f"There are no {preferred_category.lower()} items "
                f"under {budget:,} MMK. "
                "Would you like a lower-priced category?"
            )

    if _has_term(context, SEAFOOD_TERMS):
        if burmese:
            return (
                "နမူနာ menu ထဲမှာ ပုစွန်/ပင်လယ်စာ item မပါသေးပါ။ "
                "ရှိတဲ့ Burmese food, snack, drink တွေထဲက အစားထိုးအကြံပြုပေးနိုင်ပါတယ်။"
            )
        return (
            "The sample menu has no prawn or seafood item. I can suggest an "
            "alternative from the Burmese food, snack, or drink menu."
        )

    if _has_term(context, NO_SPICY_TERMS):
        picks = [item for item in MENU if item["category"] == "Drink"][:2]
        if burmese:
            return (
                "သင့်စကားဝိုင်းအရ အစပ်မကြိုက်တာကို ထည့်စဉ်းစားထားပါတယ်။ "
                "Menu မှာ ဟင်းပွဲတွေရဲ့ spice level ကို မဖော်ပြထားလို့ "
                "မစပ်ကြောင်း အာမမခံနိုင်ပါ။ "
                f"သောက်စရာအနေနဲ့ {_format_item(picks[0])} သို့မဟုတ် "
                f"{_format_item(picks[1])} ကိုရွေးနိုင်ပါတယ်။"
            )
        return (
            "I noted that you prefer to avoid spicy food. The menu does not list "
            "spice levels, so I can't confirm which dishes are mild. "
            f"For a drink, try {_format_item(picks[0])} or "
            f"{_format_item(picks[1])}."
        )

    if _has_term(context, NO_SWEET_TERMS):
        candidates = [
            item for item in MENU if item["category"] in ("Burmese Foods", "Drink")
        ]
        picks = candidates[:2]
        if burmese:
            return (
                "အချိုမကြိုက်တာကို ထည့်စဉ်းစားပြီး "
                f"{_format_item(picks[0])} သို့မဟုတ် {_format_item(picks[1])} "
                "ကိုအကြံပြုပါတယ်။ ပါဝင်ပစ္စည်းအသေးစိတ်ကို menu မှာ မဖော်ပြထားပါ။"
            )
        return (
            "Since you prefer less sweetness, consider "
            f"{_format_item(picks[0])} or {_format_item(picks[1])}. "
            "Ingredient details are not listed in this sample menu."
        )

    picks = candidates[:2]
    if preferred_category == "Drink":
        picks = [
            item
            for item in MENU
            if item["name"].startswith(("Strawberry Juice", "Orange Juice"))
        ]
    if burmese:
        preference = (
            "သင့်စိတ်ဝင်စားတဲ့ drink category"
            if preferred_category == "Drink"
            else "နမူနာ menu နဲ့ သင့်ရွေးချယ်မှု"
        )
        return (
            f"{preference} ကိုကြည့်ပြီး {_format_item(picks[0])} နဲ့ "
            f"{_format_item(picks[1])} ကိုအကြံပြုပါတယ်။ ဘယ်အရသာကို ပိုကြိုက်လဲ?"
        )
    return (
        f"Based on your interest in {preferred_category.lower()}, I recommend "
        f"{_format_item(picks[0])} and {_format_item(picks[1])}. "
        "Which one sounds better?"
    )


def analyze_chat(messages: list[ChatMessage]) -> str:
    user_messages = [
        message.content.strip().casefold()
        for message in messages
        if message.role == "user"
    ]
    latest = user_messages[-1]
    context = " ".join(user_messages)
    burmese = any("\u1000" <= char <= "\u109f" for char in latest)

    if _has_term(latest, HOUR_TERMS):
        if burmese:
            return "နမူနာဆိုင်ဖွင့်ချိန်က နေ့တိုင်း မနက် ၉ နာရီကနေ ည ၉ နာရီအထိပါ။"
        return "The sample restaurant is open daily from 9:00 AM to 9:00 PM."
    if _has_term(latest, MENU_TERMS):
        return _menu_reply(burmese)
    if (
        _has_term(latest, RECOMMEND_TERMS)
        or _has_term(latest, NO_SPICY_TERMS)
        or _has_term(latest, NO_SWEET_TERMS)
        or _has_term(latest, SEAFOOD_TERMS)
        or any(_category_scores(latest).values())
    ):
        return _recommend_reply(context, burmese)
    if any(word in latest for word in ("hello", "hi", "မင်္ဂလာပါ")):
        if burmese:
            return (
                "မင်္ဂလာပါ။ သင်ကြိုက်တဲ့အစားအစာ၊ budget ဒါမှမဟုတ် "
                "သောက်စရာကို ပြောပြပါ—နမူနာ menu ထဲက ရွေးချယ်စရာတွေကို "
                "နှိုင်းယှဉ်အကြံပြုပေးမယ်။"
            )
        return (
            "Hello! Tell me what you like, your budget, or whether you want food "
            "or a drink. I’ll compare options from the sample menu."
        )
    if burmese:
        return (
            "သင့်အကြိုက်နဲ့ budget ကို စဉ်းစားပြီး အကြံပြုပေးနိုင်ပါတယ်။ "
            "ဥပမာ—‘၄၀၀၀ MMK အောက် သောက်စရာတစ်ခု အကြံပြုပါ’ လို့မေးနိုင်ပါတယ်။"
        )
    return (
        "I can analyze your preferences and suggest items from the sample menu. "
        "Try asking for a drink recommendation or setting a budget, such as "
        "‘a drink under 4,000 MMK’."
    )


@router.post("", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    return ChatResponse(reply=analyze_chat(request.messages))
