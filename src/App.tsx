import { useEffect, useRef, useState } from 'react'

type Product = { id: string; name: string; price: number; unit: string; emoji: string }
type Message = { id: number; from: 'bot' | 'user'; text: string; time: string }
type CartItem = { productId: string; qty: number }

const products: Product[] = [
  { id: 'rice', name: 'Rice (50kg bag)', price: 68000, unit: 'bag', emoji: '🍚' },
  { id: 'beans', name: 'Beans (25kg bag)', price: 42000, unit: 'bag', emoji: '🫘' },
  { id: 'oil', name: 'Vegetable oil (5L)', price: 14500, unit: 'keg', emoji: '🛢️' },
  { id: 'tomatoes', name: 'Fresh tomatoes (basket)', price: 18000, unit: 'basket', emoji: '🍅' },
  { id: 'chicken', name: 'Whole chicken', price: 9500, unit: 'piece', emoji: '🍗' },
  { id: 'eggs', name: 'Eggs (crate of 30)', price: 6200, unit: 'crate', emoji: '🥚' },
  { id: 'yam', name: 'Yam (set of 5)', price: 11000, unit: 'set', emoji: '🍠' },
  { id: 'pepper', name: 'Pepper mix (bucket)', price: 8500, unit: 'bucket', emoji: '🌶️' },
]

const naira = (amount: number) => '₦' + amount.toLocaleString('en-NG')
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

const quickReplies = ['See products', 'My cart', 'Delivery info', 'Opening hours', 'Talk to a human']

let nextId = 1
const msg = (from: 'bot' | 'user', text: string): Message => ({ id: nextId++, from, text, time: now() })

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    msg('bot', 'Hello, and welcome to Kano Fresh Mart. 👋\n\nI can show you today\'s products, take your order, and send it to the shop on WhatsApp.\n\nTap a button below, or type something like "2 bags of rice".'),
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  const cartTotal = cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId)
    return sum + (product ? product.price * item.qty : 0)
  }, 0)
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  function addToCart(productId: string, qty: number) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        return prev.map((item) => (item.productId === productId ? { ...item, qty: item.qty + qty } : item))
      }
      return [...prev, { productId, qty }]
    })
  }

  function cartText(currentCart: CartItem[]) {
    if (currentCart.length === 0) return 'Your cart is empty. Tap "See products" and tell me what you need.'
    const lines = currentCart.map((item) => {
      const product = products.find((p) => p.id === item.productId)!
      return `${product.emoji} ${product.name} × ${item.qty} — ${naira(product.price * item.qty)}`
    })
    const total = currentCart.reduce((sum, item) => sum + products.find((p) => p.id === item.productId)!.price * item.qty, 0)
    return `Your cart:\n${lines.join('\n')}\n\nTotal: ${naira(total)}\n\nType "checkout" and I will prepare your order for WhatsApp, or keep adding items.`
  }

  function botReply(raw: string): string {
    const text = raw.toLowerCase().trim()

    if (/(^|\b)(hi|hello|hey|salam|sannu)\b/.test(text)) {
      return 'Hello again. 👋 What would you like today? Tap "See products" or just tell me, for example "1 crate of eggs".'
    }
    if (text.includes('product') || text.includes('catalog') || text.includes('price') || text.includes('menu') || text.includes('sell')) {
      const lines = products.map((p) => `${p.emoji} ${p.name} — ${naira(p.price)}`)
      return `Today's products:\n${lines.join('\n')}\n\nTell me what you want, like "2 baskets of tomatoes".`
    }
    if (text.includes('cart') || text.includes('basket') && text.includes('my')) {
      return cartText(cart)
    }
    if (text.includes('deliver')) {
      return 'We deliver within Kano metropolis.\n\n• Same day for orders before 4pm\n• Delivery fee: ₦1,500 (free above ₦100,000)\n• Pay on delivery by transfer or cash\n\nShall I show you the products?'
    }
    if (text.includes('hour') || text.includes('open') || text.includes('close')) {
      return 'We are open Monday to Saturday, 8:00am – 9:00pm, and Sunday 10:00am – 6:00pm.'
    }
    if (text.includes('human') || text.includes('person') || text.includes('agent') || text.includes('call')) {
      return 'No problem. You can reach the shop directly on WhatsApp at +234 708 394 7529, or keep ordering here and I will pass everything along with your order.'
    }
    if (text.includes('checkout') || text.includes('order') && (text.includes('place') || text.includes('send') || text.includes('confirm'))) {
      if (cart.length === 0) return 'Your cart is still empty, so there is nothing to check out yet. Tap "See products" to start.'
      return `Ready when you are. ${cartText(cart)}\n\nTap the green "Send order on WhatsApp" button below the chat and your order opens in WhatsApp, addressed to the shop.`
    }
    if (text.includes('clear') || text.includes('empty') || text.includes('remove all')) {
      setCart([])
      return 'Done — your cart is empty. What would you like instead?'
    }
    if (text.includes('thank')) {
      return 'You are welcome. Anything else from the shop today?'
    }

    // Try to understand an order like "2 bags of rice" or "eggs x3"
    const qtyMatch = text.match(/(\d+)\s*(?:x|×)?\s*(?:bags?|baskets?|crates?|kegs?|sets?|buckets?|pieces?)?\s*(?:of\s+)?/)
    const qty = qtyMatch && qtyMatch[1] ? parseInt(qtyMatch[1], 10) : 1
    const found = products.find((p) => {
      const keywords = p.name.toLowerCase().replace(/\(.*\)/, '').trim().split(' ')
      return keywords.some((word) => word.length > 3 && text.includes(word.replace(/s$/, '')))
    })
    if (found) {
      addToCart(found.id, qty)
      const newCart = (() => {
        const existing = cart.find((item) => item.productId === found.id)
        return existing
          ? cart.map((item) => (item.productId === found.id ? { ...item, qty: item.qty + qty } : item))
          : [...cart, { productId: found.id, qty }]
      })()
      return `Added ${found.emoji} ${found.name} × ${qty} (${naira(found.price * qty)}).\n\n${cartText(newCart)}`
    }

    return 'I did not quite catch that. You can tap "See products", ask about delivery or opening hours, or order like this: "2 bags of rice".'
  }

  function send(raw: string) {
    const text = raw.trim()
    if (!text || typing) return
    setMessages((prev) => [...prev, msg('user', text)])
    setInput('')
    setTyping(true)
    window.setTimeout(() => {
      const reply = botReply(text)
      setMessages((prev) => [...prev, msg('bot', reply)])
      setTyping(false)
    }, 750)
  }

  const orderMessage = encodeURIComponent(
    `Hello Kano Fresh Mart, I would like to order:\n` +
      cart.map((item) => {
        const product = products.find((p) => p.id === item.productId)!
        return `- ${product.name} x ${item.qty} (${naira(product.price * item.qty)})`
      }).join('\n') +
      `\nTotal: ${naira(cartTotal)}\nPlease confirm availability and delivery. Thank you.`,
  )

  return (
    <div className="min-h-screen bg-[#e7dfd3] text-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[1fr_420px] lg:items-start">
        {/* Explanation panel */}
        <section className="order-2 lg:order-1 lg:pt-6">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">WhatsApp Business Assistant</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Your shop, answering customers on WhatsApp — even at midnight.
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed text-slate-600 dark:text-slate-300">
            This demo assistant for a fictional Kano grocery store greets customers, shows products with prices, understands orders typed in plain words, keeps a running cart, and hands the finished order to the shop on WhatsApp.
          </p>
          <ul className="mt-6 max-w-xl space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {[
              ['Instant replies, 24/7', 'Prices, delivery info, and opening hours answered in seconds, not hours.'],
              ['Orders in plain language', 'Customers type "2 bags of rice" — the assistant understands and builds the cart.'],
              ['Clean handoff to the owner', 'Checkout opens WhatsApp with the full order pre-written, ready to send.'],
              ['No app to install', 'It meets customers where they already are: WhatsApp.'],
            ].map(([title, text]) => (
              <li key={title} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white">✓</span>
                <span><strong className="text-slate-900 dark:text-white">{title}.</strong> {text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-xl rounded-3xl border border-emerald-700/20 bg-white/70 p-5 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-900">
            In production this same flow connects to the WhatsApp Business API, so the assistant lives inside the shop's real WhatsApp number, with payments and delivery tracking added.
          </p>
          <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
            A demo by MercuReal Tech Solutions · sadiqahmadnasir7@gmail.com
          </p>
        </section>

        {/* Phone */}
        <section className="order-1 mx-auto w-full max-w-[420px] lg:order-2" aria-label="Chat demo">
          <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-[#ece5dd] shadow-2xl dark:border-slate-700 dark:bg-[#0b141a]">
            {/* Chat header */}
            <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white dark:bg-[#1f2c34]">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-lg">🛒</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold leading-tight">Kano Fresh Mart</p>
                <p className="text-xs text-emerald-100/90">{typing ? 'typing…' : 'online · replies instantly'}</p>
              </div>
              <span aria-hidden="true" className="text-lg">📞</span>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="h-[430px] space-y-2 overflow-y-auto px-3 py-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                      m.from === 'user'
                        ? 'rounded-br-md bg-[#dcf8c6] text-slate-900 dark:bg-[#005c4b] dark:text-white'
                        : 'rounded-bl-md bg-white text-slate-900 dark:bg-[#1f2c34] dark:text-slate-100'
                    }`}
                  >
                    {m.text}
                    <span className={`mt-1 block text-right text-[10px] ${m.from === 'user' ? 'text-emerald-800/70 dark:text-emerald-100/70' : 'text-slate-400'}`}>
                      {m.time}{m.from === 'user' ? ' ✓✓' : ''}
                    </span>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm text-slate-400 shadow-sm dark:bg-[#1f2c34]" aria-label="Assistant is typing">
                    ● ● ●
                  </div>
                </div>
              )}
            </div>

            {/* Quick replies */}
            <div className="flex gap-2 overflow-x-auto px-3 pb-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  onClick={() => send(reply)}
                  className="shrink-0 rounded-full border border-emerald-700/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50 dark:border-slate-600 dark:bg-[#1f2c34] dark:text-emerald-300"
                >
                  {reply}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              className="flex items-center gap-2 px-3 pb-4 pt-1"
              onSubmit={(e) => { e.preventDefault(); send(input) }}
            >
              <label className="sr-only" htmlFor="chat-input">Type a message</label>
              <input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message, e.g. 2 bags of rice"
                className="min-w-0 flex-1 rounded-full border border-black/5 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-600/40 dark:bg-[#1f2c34] dark:text-white"
              />
              <button
                aria-label="Send message"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25d366] text-lg text-white shadow-lg shadow-emerald-600/30 transition hover:bg-[#1fb857]"
              >
                ➤
              </button>
            </form>
          </div>

          {/* Cart bar */}
          <div className="mt-4 rounded-3xl bg-white p-4 shadow-lg dark:bg-slate-900">
            <div className="flex items-center justify-between text-sm">
              <p className="font-bold text-slate-900 dark:text-white">
                Cart {cartCount > 0 ? `· ${cartCount} item${cartCount === 1 ? '' : 's'}` : 'is empty'}
              </p>
              <p className="font-extrabold text-emerald-700 dark:text-emerald-400">{cartCount > 0 ? naira(cartTotal) : ''}</p>
            </div>
            {cart.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId)!
                  return <li key={item.productId}>{product.emoji} {product.name} × {item.qty} — {naira(product.price * item.qty)}</li>
                })}
              </ul>
            )}
            <a
              href={cart.length > 0 ? `https://wa.me/2347083947529?text=${orderMessage}` : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={cart.length === 0}
              className={`mt-3 block rounded-full px-5 py-3 text-center text-sm font-bold text-white transition ${cart.length > 0 ? 'bg-[#25d366] shadow-lg shadow-emerald-600/25 hover:bg-[#1fb857]' : 'cursor-not-allowed bg-slate-300 dark:bg-slate-700'}`}
            >
              Send order on WhatsApp
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
