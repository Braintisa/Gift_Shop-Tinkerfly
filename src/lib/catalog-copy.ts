const collectionGuides = new Map([
  ["roses bouquets", "Compare classic red roses and multicolour bouquets for anniversaries, romantic gifts, or a surprise. The individual bouquet pages show the design and its price in Sri Lankan rupees."],
  ["premium roses bouquets", "Browse larger rose arrangements and glitter rose designs for proposals and graduations. If you are ordering for an event, share the date and preferred colours when you enquire."],
  ["flower bouquets", "Explore tulip, lily and mixed-flower designs. Use the product photos to compare colours and presentation, and check the details with us if you have a particular flower in mind."],
  ["graduation bouquets", "Browse graduation roses and bouquets with a teddy. When ordering for a ceremony, share its date and the delivery location so we can confirm timing with you."],
  ["teddy bouquets", "Find teddy gifts and character-themed arrangements, including Stitch and Hello Kitty designs. Compare each bouquet by its photo and confirm any substitutions before you order."],
  ["chocolate bouquets", "Compare bouquet designs featuring treats such as Kinder Joy, KitKat or Ferrero Rocher, including arrangements paired with roses or a mini teddy. Ask about the exact chocolates if you have an allergy or dietary requirement."],
  ["butterfly bouquets", "Explore butterfly-themed arrangements by colour, from purple and blue to pink and monarch-inspired designs. Each product page shows the specific design and its price."],
  ["photo bouquets", "Browse photo bouquet designs for birthdays, anniversaries and family gifts. Ask how to send your pictures and confirm the photo layout before placing your order."],
]);

const bouquetDescriptions = new Map([
  ["bouquet for boyfriend", "Red roses in black-and-white tuxedo-style wrapping make this a distinctive gift for a boyfriend, from an anniversary to a birthday surprise."],
  ["multicolor roses bouquet", "Multiple rose colours in one arrangement. A brighter choice for celebrations when you prefer a mixed palette to a single shade of roses."],
  ["red roses bouquet", "A red rose arrangement for an anniversary, a romantic gesture, or a surprise. Use the bouquet photo to check the presentation before ordering."],
  ["premium glitter red roses bouquet for proposal", "Red roses with a glitter finish, styled for a proposal. Share the proposal date and delivery location when you enquire."],
  ["premium red glitter 160 roses bouquet", "A statement arrangement of 160 red roses with a glitter finish. Contact us for delivery timing for this larger bouquet."],
  ["tulip bouquet", "A tulip bouquet for someone who prefers a simple floral arrangement. Check the pictured design and confirm your preferred colour on WhatsApp."],
  ["graduation teddy bouquet with red mix roses", "A graduation teddy paired with a red rose mix. Share the ceremony date when you enquire about delivery."],
  ["graduation teddy bouquet with tulips", "A graduation bouquet pairing tulips with a teddy. Check the product photo and confirm your ceremony date when ordering."],
  ["stitch bouquet", "A Stitch-themed bouquet for a fan of the character. Compare the pictured wrapping and arrangement before placing your gift order."],
  ["ferrero rocher & red roses bouquet", "Ferrero Rocher chocolates paired with red roses in a single gift bouquet, for someone who enjoys both flowers and chocolate."],
  ["kitkat bouquet with red roses & mini teddy", "A gift bouquet combining KitKat, red roses and a mini teddy. Check the pictured arrangement and ask about delivery to your recipient."],
  ["birthday photo bouquet", "A photo bouquet for a birthday gift. Ask how to share your chosen pictures and confirm the arrangement and delivery date before ordering."],
  ["anniversary photo bouquet", "An anniversary bouquet built around your photos. Contact us about sending the pictures you want to include and confirming the delivery date."],
]);

const normalizedName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

export const collectionGuide = (name: string) => collectionGuides.get(normalizedName(name));
export const bouquetDescription = (name: string) => bouquetDescriptions.get(normalizedName(name));
