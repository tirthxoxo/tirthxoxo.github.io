
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var toastTimer=null;
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("on");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("on")},3400)}


/* ---------- language, translation, persistence ---------- */
var LANGS={
  en:{label:"English",tts:"en-IN",translate:"Translate",copy:"Copy",speak:"Speak",stop:"Stop",open:"Open tool",copied:"Copied ✓"},
  hi:{label:"हिन्दी",tts:"hi-IN",translate:"अनुवाद",copy:"कॉपी",speak:"सुनें",stop:"रोकें",open:"टूल खोलें",copied:"कॉपी हो गया ✓"},
  gu:{label:"ગુજરાતી",tts:"gu-IN",translate:"અનુવાદ",copy:"કૉપી",speak:"સાંભળો",stop:"બંધ કરો",open:"ટૂલ ખોલો",copied:"કૉપી થઈ ગયું ✓"}
};
var GREETING={
  en:"Hello! I'm Orbit. Tell me what you need — a letter, a photo, your khata, a safe walk, or an evening plan — and I'll do it.",
  hi:"नमस्ते! मैं Orbit हूँ। बताइए आपको क्या चाहिए — पत्र, फोटो, खाता, सुरक्षित वॉक या शाम का प्लान — मैं कर दूँगा।",
  gu:"નમસ્તે! હું Orbit છું. કહો તમને શું જોઈએ છે — પત્ર, ફોટો, ખાતું, સુરક્ષિત વૉક કે સાંજનો પ્લાન — હું કરી આપીશ."
};
var currentLang="en",currentTool="photo",workspaceOpen=false,stateReady=false,saveTimer=null;
var STORE_KEY="orbit-ai-state-v1";
function loadStored(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||"null")||{}}catch(e){return{}}}
var storedState=loadStored();
if(storedState.lang&&LANGS[storedState.lang])currentLang=storedState.lang;
var FORM_IDS=["docText","docLang","letterName","letterType","letterRough","photoText","aiPrompt","storyWho","storyTitle","storyText","khataQuick","medName","medTime","medFreq","scamText","sosName","sosPhone","moodBudget","moodCity","astroDate","astroTime","astroPlace","astroGoal","chatInput"];
function collectForm(){var f={};FORM_IDS.forEach(function(id){var el=$(id);if(el)f[id]=el.value});return f}
function collectPressed(){var o={};["photoStyles","aiStyles","aiAspect","moodSeg","sosCheck","astroHabits"].forEach(function(id){var el=$(id);if(el)o[id]=Array.prototype.map.call(el.querySelectorAll("button"),function(b){return b.getAttribute("aria-pressed")==="true"})});return o}
function saveState(immediate){
  if(!stateReady)return;
  clearTimeout(saveTimer);
  var run=function(){
    try{
      if(typeof syncCurrentSession==="function")syncCurrentSession();
      var state={v:1,premium:2,theme:document.documentElement.dataset.theme||"dark",lang:currentLang,
        currentTool:currentTool,workspaceOpen:workspaceOpen,
        talkMode:(typeof talkMode!=="undefined"?talkMode:false),autoListen:(typeof autoListen!=="undefined"?autoListen:false),
        khata:(typeof khata!=="undefined"?khata:[]),meds:(typeof meds!=="undefined"?meds:[]),
        sessions:(typeof sessions!=="undefined"?sessions.slice(0,12):[]),
        currentSessionId:(typeof currentSessionId!=="undefined"?currentSessionId:null),
        form:collectForm(),pressed:collectPressed(),
        mood:(typeof mood!=="undefined"?mood:"sad"),photoStyle:(typeof photoStyle!=="undefined"?photoStyle:"passport"),
        photoAdj:(typeof photoAdj!=="undefined"?photoAdj:null),photoBg:(typeof photoBg!=="undefined"?photoBg:"#ffffff"),
        photoData:(typeof photoDataURL!=="undefined"?photoDataURL:null),
        aiStyle:(typeof aiStyle!=="undefined"?aiStyle:"realistic"),
        aiAspect:(typeof aiAspect!=="undefined"?aiAspect:"square"),
        photoIsGenerated:(typeof photoIsGenerated!=="undefined"?photoIsGenerated:false)};
      var json=JSON.stringify(state);
      while(json.length>850000&&state.sessions.length>1){state.sessions.pop();json=JSON.stringify(state)}
      localStorage.setItem(STORE_KEY,json);
    }catch(e){
      try{localStorage.setItem(STORE_KEY,JSON.stringify({v:1,premium:2,theme:document.documentElement.dataset.theme,lang:currentLang,currentTool:currentTool,workspaceOpen:workspaceOpen}))}catch(e2){}
    }
  };
  if(immediate)run();else saveTimer=setTimeout(run,250);
}
function copyText(text,msg){
  function fallback(){
    var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");toast(msg||"Copied ✓")}catch(e){toast("Select the text to copy it.")}
    ta.remove();
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){toast(msg||"Copied ✓")}).catch(fallback);
  }else fallback();
}
/* phrase dictionary: [English, Hindi, Gujarati] — tool content (letters, place names) stays as-is */
var PHRASES=[
["Hello! I'm Orbit. Tell me what you need — a letter, a photo, your khata, a safe walk, or an evening plan — and I'll do it.",GREETING.hi,GREETING.gu],
["I can do that with one of my eleven tools. Try a suggestion below, or tell me in simple words.","मैं यह अपने ग्यारह टूल में से किसी एक से कर सकता हूँ। नीचे दिया सुझाव आज़माएँ, या आसान शब्दों में बताएँ।","હું આ મારા અગિયાર ટૂલમાંથી એકથી કરી શકું છું. નીચેનું સૂચન અજમાવો, અથવા સરળ શબ્દોમાં કહો."],
["I didn't quite catch that — but I have ","समझ नहीं आया — लेकिन मेरे पास ","બરાબર સમજાયું નહીં — પણ મારી પાસે "],
["11 tools","11 टूल","11 ટૂલ"],
[" ready. Tap one, or tell me in simple words:"," तैयार हैं। एक चुनें, या आसान शब्दों में बताएँ:", " તૈયાર છે. એક પસંદ કરો, અથવા સરળ શબ્દોમાં કહો:"],
["Here are my 11 tools — tap one to open it:","ये रहे मेरे 11 टूल — खोलने के लिए एक पर टैप करें:","આ રહ્યા મારા 11 ટૂલ — ખોલવા માટે એક પર ટૅપ કરો:"],
["You're welcome! Anything else — a letter, a photo, your khata?","आपका स्वागत है! और कुछ — पत्र, फोटो, आपका खाता?","તમારું સ્વાગત છે! બીજું કંઈ — પત્ર, ફોટો, તમારું ખાતું?"],
["I'm Orbit — many tools, one orbit. I write letters, make photos, keep your khata, check scams, plan evenings and walk you home safely. What shall we do?","मैं Orbit हूँ — कई टूल, एक ऑर्बिट। मैं पत्र लिखता हूँ, फोटो बनाता हूँ, खाता रखता हूँ, स्कैम जाँचता हूँ, शाम का प्लान बनाता हूँ और आपको सुरक्षित घर पहुँचाता हूँ। क्या करें?","હું Orbit છું — ઘણા ટૂલ, એક ઓર્બિટ. હું પત્ર લખું છું, ફોટો બનાવું છું, ખાતું રાખું છું, સ્કેમ તપાસું છું, સાંજનો પ્લાન બનાવું છું અને તમને સુરક્ષિત ઘરે પહોંચાડું છું. શું કરીએ?"],
["Something went wrong on my side — sorry about that. Try again, or tap a tool below.","मेरी तरफ से कुछ गड़बड़ हो गई — माफ़ कीजिए। फिर से कोशिश करें, या नीचे कोई टूल चुनें।","મારી તરફથી કંઈક ખોટું થયું — માફ કરશો. ફરી પ્રયાસ કરો, અથવા નીચે કોઈ ટૂલ પસંદ કરો."],
["I can't check live weather in this demo yet. But I can plan your evening around the mood — try “I am sad, budget 200”.","इस डेमो में मैं अभी लाइव मौसम नहीं देख सकता। लेकिन मूड के हिसाब से शाम का प्लान बना सकता हूँ — “I am sad, budget 200” आज़माएँ।","આ ડેમોમાં હું હજુ લાઇવ હવામાન જોઈ શકતો નથી. પણ મૂડ પ્રમાણે સાંજનો પ્લાન બનાવી શકું છું — “I am sad, budget 200” અજમાવો."],
["Used ","इस्तेमाल किया: ","વાપર્યું: "],
["Fake call incoming from","फेक कॉल आ रही है:","ફેક કૉલ આવી રહ્યો છે:"],
["Pick up and walk towards people.","फोन उठाएँ और लोगों की तरफ चलें।","ફોન ઉપાડો અને લોકો તરફ ચાલો."],
["started (simulation)","शुरू हुआ (सिमुलेशन)","શરૂ થયું (સિમ્યુલેશન)"],
["route safety score","रूट सुरक्षा स्कोर","રૂટ સલામતી સ્કોર"],
["sharing with","साझा किया जा रहा है:","શેર થઈ રહ્યું છે:"],
["Watch the route progress in the workspace below. Hold the red SOS button there for a silent message, or say “fake call”.","वर्कस्पेस में रूट की प्रगति देखें। साइलेंट संदेश के लिए वहाँ लाल SOS बटन दबाकर रखें, या “fake call” कहें।","વર્કસ્પેસમાં રૂટની પ્રગતિ જુઓ. સાઇલન્ટ સંદેશ માટે ત્યાં લાલ SOS બટન દબાવી રાખો, અથવા “fake call” કહો."],
["Got it —","समझ गया —","સમજાઈ ગયું —"],
["Here’s your evening:","यह रहा आपका शाम का प्लान:","આ રહ્યો તમારો સાંજનો પ્લાન:"],
["Evening plan","शाम का प्लान","સાંજનો પ્લાન"],
["Checking that message…","उस संदेश की जाँच हो रही है…","એ સંદેશની તપાસ થઈ રહી છે…"],
["Paste the full suspicious message here in chat, or open Scam Shield and paste it there — I'll check it before you tap anything.","पूरा संदिग्ध संदेश यहाँ चैट में पेस्ट करें, या Scam Shield खोलकर वहाँ पेस्ट करें — कुछ भी टैप करने से पहले मैं जाँच करूँगा।","આખો શંકાસ્પદ સંદેશ અહીં ચેટમાં પેસ્ટ કરો, અથવા Scam Shield ખોલીને ત્યાં પેસ્ટ કરો — કંઈ પણ ટૅપ કરતા પહેલાં હું તપાસ કરીશ."],
["Generating your","आपका","તમારો"],
["preview…","प्रीव्यू बन रहा है…","પ્રીવ્યૂ બની રહ્યો છે…"],
["Upload your own photo in Photo Studio, or describe one and Orbit generates it — then download the PNG.","Photo Studio में अपनी फोटो अपलोड करें, या शब्दों में बताएँ और Orbit बना देगा — फिर PNG डाउनलोड करें।","Photo Studio માં તમારો ફોટો અપલોડ કરો, અથવા શબ્દોમાં કહો અને Orbit બનાવી આપશે — પછી PNG ડાઉનલોડ કરો."],
["Generating your photo…","आपकी फोटो बन रही है…","તમારો ફોટો બની રહ્યો છે…"],
["Text to Photo","टेक्स्ट से फोटो","ટેક્સ્ટથી ફોટો"],
["AI photo ready — it's also loaded in Photo Studio for editing and watermarked download.","AI फोटो तैयार है — एडिट और वॉटरमार्क डाउनलोड के लिए Photo Studio में भी लोड हो गई है।","AI ફોટો તૈયાર છે — એડિટ અને વૉટરમાર્ક ડાઉનલોડ માટે Photo Studio માં પણ લોડ થઈ ગયો છે."],
["Edit / download in Photo Studio","Photo Studio में एडिट / डाउनलोड","Photo Studio માં એડિટ / ડાઉનલોડ"],
["Another version","एक और वर्शन","બીજું વર્ઝન"],
["Generate a photo from text","शब्दों से फोटो बनाएँ","શબ્દોથી ફોટો બનાવો"],
["Describe it — AI paints it for you","बताइए — AI आपके लिए बना देगा","કહો — AI તમારા માટે બનાવી આપશે"],
["Added to khata:","खाते में जोड़ा गया:","ખાતામાં ઉમેર્યું:"],
["Ledger total now:","खाते का कुल अब:","ખાતાનો કુલ હવે:"],
["Reminder set:","रिमाइंडर सेट:","રિમાઇન્ડર સેટ:"],
["Orbit reminds — for dose or diagnosis, always ask your doctor.","Orbit सिर्फ याद दिलाता है — दवा की मात्रा या निदान के लिए हमेशा डॉक्टर से पूछें।","Orbit ફક્ત યાદ અપાવે છે — દવાની માત્રા કે નિદાન માટે હંમેશા ડૉક્ટરને પૂછો."],
["letter is ready:","पत्र तैयार है:","પત્ર તૈયાર છે:"],
["Your ","आपका ","તમારો "],
["Full letter + Copy button in the workspace below.","पूरा पत्र + कॉपी बटन नीचे वर्कस्पेस में है।","આખો પત્ર + કૉપી બટન નીચે વર્કસ્પેસમાં છે."],
["Here’s that document in simple words:","यह रहा वह दस्तावेज़ आसान शब्दों में:","આ રહ્યો એ દસ્તાવેજ સરળ શબ્દોમાં:"],
["(Using the sample circular in the workspace — paste your own document there, or here in chat, and I'll explain that instead.)","(वर्कस्पेस के नमूना सर्कुलर का उपयोग किया — अपना दस्तावेज़ वहाँ या यहाँ चैट में पेस्ट करें, मैं वही समझाऊँगा।)","(વર્કસ્પેસના નમૂના સર્ક્યુલરનો ઉપયોગ કર્યો — તમારો દસ્તાવેજ ત્યાં અથવા અહીં ચેટમાં પેસ્ટ કરો, હું એ જ સમજાવીશ.)"],
["Saved to the family timeline. Here’s the keepsake card:","परिवार की टाइमलाइन में सहेजा गया। यह रहा यादगार कार्ड:","પરિવારની ટાઇમલાઇનમાં સાચવ્યું. આ રહ્યું યાદગાર કાર્ડ:"],
["told by","कहने वाले:","કહેનાર:"],
["Revision pack ready:","रिवीजन पैक तैयार है:","રિવિઝન પેક તૈયાર છે:"],
["(Using the sample notes in the workspace — paste your own notes there, or here in chat, for your quiz.)","(वर्कस्पेस के नमूना नोट्स का उपयोग किया — अपने नोट्स वहाँ या यहाँ चैट में पेस्ट करें।)","(વર્કસ્પેસની નમૂના નોટ્સનો ઉપયોગ કર્યો — તમારી નોટ્સ ત્યાં અથવા અહીં ચેટમાં પેસ્ટ કરો.)"],
["Your day card — fun first, plan second:","आपका डे कार्ड — पहले मज़ा, फिर प्लान:","તમારું ડે કાર્ડ — પહેલાં મજા, પછી પ્લાન:"],
["Opening ","खोल रहा हूँ: ","ખોલી રહ્યો છું: "],
[" for you."," आपके लिए।"," તમારા માટે."],
["Reply language set to English. Ask me anything.","जवाब की भाषा हिन्दी कर दी गई है। कुछ भी पूछिए।","જવાબની ભાષા ગુજરાતી કરી દીધી છે. કંઈ પણ પૂછો."],
["Spot:","जगह:","સ્થળ:"],["Food:","खाना:","ખાવાનું:"],["Song vibe:","गाने का मूड:","ગીતનો મૂડ:"],["Route:","रास्ता:","રસ્તો:"],
["Budget split:","बजट बँटवारा:","બજેટ વહેંચણી:"],["travel ₹","यात्रा ₹","મુસાફરી ₹"],["food ₹","खाना ₹","ખાવાનું ₹"],
["treat/dessert ₹","ट्रीट/मिठास ₹","ટ્રીટ/મીઠાઈ ₹"],["total ✓ within budget","कुल ✓ बजट के अंदर","કુલ ✓ બજેટની અંદર"],
["Scam Shield verdict","Scam Shield का फैसला","Scam Shield નો નિર્ણય"],
["High risk — likely scam","ज़्यादा खतरा — संभवतः स्कैम","વધુ જોખમ — સંભવત સ્કેમ"],
["Suspicious — be careful","संदिग्ध — सावधान रहें","શંકાસ્પદ — સાવધ રહો"],
["Looks safer — still verify","सुरक्षित लगता है — फिर भी जाँच लें","સુરક્ષિત લાગે છે — છતાં ચકાસી લો"],
["Risk score:","जोखिम स्कोर:","જોખમ સ્કોર:"],
["Contains a link — check where it really goes","इसमें लिंक है — देखें वह असल में कहाँ जाता है","આમાં લિંક છે — જુઓ એ ખરેખર ક્યાં જાય છે"],
["Asks for OTP / PIN / password — real banks NEVER do this","OTP / PIN / पासवर्ड माँग रहा है — असली बैंक ऐसा कभी नहीं करते","OTP / PIN / પાસવર્ડ માંગે છે — સાચી બેંક આવું ક્યારેય કરતી નથી"],
["Urgency / fear pressure (“immediately”, “court”, “blocked”)","जल्दी / डर का दबाव (“तुरंत”, “कोर्ट”, “ब्लॉक”)","ઉતાવળ / ડરનું દબાણ (“તરત”, “કોર્ટ”, “બ્લોક”)"],
["Classic bait topic (challan / KYC / prize / refund)","पुराना जाल (चालान / KYC / इनाम / रिफंड)","જૂની જાળ (ચલણ / KYC / ઇનામ / રિફંડ)"],
["Pushes you to pay or transfer money","पैसे देने या भेजने का दबाव डाल रहा है","પૈસા આપવા કે મોકલવાનું દબાણ કરે છે"],
["Generic greeting, not your real name","आम संबोधन है, आपका असली नाम नहीं","સામાન્ય સંબોધન છે, તમારું સાચું નામ નથી"],
["No common danger signs found.","कोई आम खतरे का संकेत नहीं मिला।","કોઈ સામાન્ય જોખમની નિશાની મળી નથી."],
["Safe step:","सुरक्षित कदम:","સુરક્ષિત પગલું:"],
["do not tap the link, do not share OTP. Type the official website yourself (e.g. echallan.parivahan.gov.in) or call the official number on your card.","लिंक पर टैप न करें, OTP न दें। आधिकारिक वेबसाइट खुद टाइप करें (जैसे echallan.parivahan.gov.in) या कार्ड पर दिए आधिकारिक नंबर पर कॉल करें।","લિંક પર ટૅપ ન કરો, OTP ન આપો. સત્તાવાર વેબસાઇટ જાતે ટાઇપ કરો (જેમ કે echallan.parivahan.gov.in) અથવા કાર્ડ પરના સત્તાવાર નંબર પર કૉલ કરો."],
["Simple explanation","सरल भाषा में समझाया","સરળ ભાષામાં સમજાવ્યું"],
["This is about:","यह इस बारे में है:","આ આ વિશે છે:"],
["Deadline found","आखिरी तारीख मिली","છેલ્લી તારીખ મળી"],
["Money mentioned","पैसे का उल्लेख","પૈસાનો ઉલ્લેખ"],
["What you must do","आपको क्या करना है","તમારે શું કરવાનું છે"],
["No clear date found — check the original paper.","कोई साफ तारीख नहीं मिली — मूल कागज़ देखें।","કોઈ સ્પષ્ટ તારીખ મળી નથી — મૂળ કાગળ જુઓ."],
["Tip: take a photo of the original and keep it safe.","सलाह: मूल कागज़ की फोटो लेकर सुरक्षित रखें।","ટિપ: મૂળ કાગળનો ફોટો લઈને સાચવી રાખો."],
["Quick summary","छोटा सारांश","ટૂંકો સારાંશ"],
["Key terms:","मुख्य शब्द:","મુખ્ય શબ્દો:"],
["Self-quiz (cover the answers)","खुद की क्विज़ (जवाब ढक लें)","જાતે ક્વિઝ (જવાબ ઢાંકી દો)"],
["answer:","जवाब:","જવાબ:"],
["Revise once tonight, once in the morning — spaced repetition beats re-reading.","एक बार आज रात, एक बार सुबह दोहराएँ — अंतराल पर दोहराना फिर से पढ़ने से बेहतर है।","એક વાર આજે રાત્રે, એક વાર સવારે ફરી જુઓ — અંતરે ફરી જોવું ફરી વાંચવા કરતાં સારું છે."],
["Day card — entertainment + productivity","डे कार्ड — मनोरंजन + उत्पादकता","ડે કાર્ડ — મનોરંજન + ઉત્પાદકતા"],
["fun only · no guaranteed predictions","सिर्फ मज़े के लिए · कोई गारंटी वाली भविष्यवाणी नहीं","ફક્ત મજા માટે · કોઈ ગેરંટીવાળી આગાહી નહીં"],
["Lucky colour (fun):","भाग्यशाली रंग (मज़े के लिए):","શુભ રંગ (મજા માટે):"],
["Lucky number (fun):","भाग्यशाली अंक (मज़े के लिए):","શુભ અંક (મજા માટે):"],
["Your real plan for today","आज का आपका असली प्लान","આજનો તમારો સાચો પ્લાન"],
["The stars are decoration. This plan is the engine.","तारे सजावट हैं। यह प्लान ही असली इंजन है।","તારા સજાવટ છે. આ પ્લાન જ સાચું એન્જિન છે."],
["Sample portrait on a clean background — upload your selfie for yours.","साफ बैकग्राउंड पर नमूना पोर्ट्रेट — अपनी सेल्फी अपलोड करें।","સાફ બેકગ્રાઉન્ડ પર નમૂના પોર્ટ્રેટ — તમારી સેલ્ફી અપલોડ કરો."],
["Bright, sharp, confident — profile-photo look.","चमकदार, साफ, आत्मविश्वासी — प्रोफ़ाइल फोटो लुक।","ચમકતો, સાફ, આત્મવિશ્વાસભર્યો — પ્રોફાઇલ ફોટો લુક."],
["Faded colours brought back, contrast repaired.","फीके रंग वापस लाए गए, कंट्रास्ट ठीक किया गया।","ઝાંખા રંગો પાછા લાવ્યા, કોન્ટ્રાસ્ટ સુધાર્યો."],
["Your text on a hand-painted style poster.","हाथ से बने स्टाइल के पोस्टर पर आपका टेक्स्ट।","હાથે બનાવેલી શૈલીના પોસ્ટર પર તમારું લખાણ."],
["Product centred, background cleaned up.","प्रोडक्ट बीच में, बैकग्राउंड साफ किया गया।","પ્રોડક્ટ વચ્ચે, બેકગ્રાઉન્ડ સાફ કર્યું."],
[" sad "," उदास "," ઉદાસ "],[" happy "," खुश "," ખુશ "],[" bored "," बोर "," કંટાળેલો "],
[" stressed "," तनाव में "," તણાવમાં "],[" celebrate "," जश्न "," ઉજવણી "],
[" budget "," बजट "," બજેટ "],[" daily."," रोज़।"," રોજ."],
["Make a passport photo","पासपोर्ट फोटो बनाएँ","પાસપોર્ટ ફોટો બનાવો"],
["Spent ₹200 on food","खाने पर ₹200 खर्च","ખાવામાં ₹200 ખર્ચ"],
["I’m sad, budget ₹200","मैं उदास हूँ, बजट ₹200","હું ઉદાસ છું, બજેટ ₹200"],
["Write an NOC letter","NOC पत्र लिखें","NOC પત્ર લખો"],
["Start safe walk","सेफ वॉक शुरू करें","સેફ વૉક શરૂ કરો"],
["Check a suspicious SMS","संदिग्ध SMS जाँचें","શંકાસ્પદ SMS તપાસો"],
["All 11 tools","सभी 11 टूल","બધા 11 ટૂલ"],
["Today is ","आज ","આજે "],["The time is ","समय है ","સમય છે "],
["The answer is ","जवाब है ","જવાબ છે "],
["Division by zero is not possible.","शून्य से भाग संभव नहीं है।","શૂન્યથી ભાગાકાર શક્ય નથી."],
["Why did the scarecrow win an award? Because he was outstanding in his field!","बिजूका को इनाम क्यों मिला? क्योंकि वह अपने खेत में सबसे अलग खड़ा था!","ચાડિયાને ઇનામ કેમ મળ્યું? કારણ કે તે પોતાના ખેતરમાં સૌથી અલગ ઊભો હતો!"]
];
PHRASES.sort(function(a,b){return b[0].length-a[0].length});
var SAY_RULES=[
[/Added ([\d,]+) rupees for (\S+) to your khata\./,"₹$1 आपके खाते में $2 के लिए जोड़े गए।","₹$1 તમારા ખાતામાં $2 માટે ઉમેર્યા."],
[/Reminder set for (.+) at ([\d:]+)\. I will remind gently\./,"$1 का रिमाइंडर $2 बजे सेट है। मैं धीरे से याद दिलाऊँगा।","$1 નું રિમાઇન્ડર $2 વાગ્યે સેટ છે. હું ધીરેથી યાદ અપાવીશ."],
[/Your (\w+) letter is written and ready to copy in the workspace below\./,"आपका $1 पत्र लिखा गया है और नीचे वर्कस्पेस में कॉपी के लिए तैयार है।","તમારો $1 પત્ર લખાઈ ગયો છે અને નીચે વર્કસ્પેસમાં કૉપી માટે તૈયાર છે."],
[/Scam check done\. (.+)\. Risk score (\d+) out of 100\. Do not tap the link or share OTP\./,"स्कैम जाँच हो गई। $1। जोखिम स्कोर 100 में से $2। लिंक पर टैप न करें और OTP न दें।","સ્કેમ તપાસ થઈ ગઈ. $1. જોખમ સ્કોર 100 માંથી $2. લિંક પર ટૅપ ન કરો અને OTP ન આપો."],
[/Here is your (\w+) evening plan within (\d+) rupees\./,"यह रहा आपका $1 शाम का प्लान, ₹$2 के अंदर।","આ રહ્યો તમારો $1 સાંજનો પ્લાન, ₹$2 ની અંદર."],
[/Document explained\. Deadline is (.+)\./,"दस्तावेज़ समझा दिया। आखिरी तारीख $1 है।","દસ્તાવેજ સમજાવી દીધો. છેલ્લી તારીખ $1 છે."],
[/Document explained\. No clear deadline found\./,"दस्तावेज़ समझा दिया। कोई साफ आखिरी तारीख नहीं मिली।","દસ્તાવેજ સમજાવી દીધો. કોઈ સ્પષ્ટ છેલ્લી તારીખ મળી નથી."],
[/Generating your photo of (.+)\. It will appear here in a few seconds\./,"आपकी फोटो बन रही है: $1। कुछ ही सेकंड में यहाँ दिखेगी।","તમારો ફોટો બની રહ્યો છે: $1. થોડી જ સેકન્ડમાં અહીં દેખાશે."],
[/Your (\w+) photo preview is ready\. Photo Studio is open — upload or take your photo, adjust it, and download the PNG\./,"आपका $1 फोटो प्रीव्यू तैयार है। Photo Studio खुला है — अपनी फोटो अपलोड करें या लें, एडजस्ट करें और PNG डाउनलोड करें।","તમારો $1 ફોટો પ્રીવ્યૂ તૈયાર છે. Photo Studio ખુલ્લું છે — તમારો ફોટો અપલોડ કરો અથવા લો, એડજસ્ટ કરો અને PNG ડાઉનલોડ કરો."],
[/Safe walk started\. Your trusted contact can see your simulated location\. I will check on you if you stop\./,"सेफ वॉक शुरू हो गया। आपका विश्वसनीय संपर्क आपकी सिमुलेटेड लोकेशन देख सकता है। अगर आप रुकेंगे तो मैं हाल पूछूँगा।","સેફ વૉક શરૂ થઈ ગયું. તમારો વિશ્વાસુ સંપર્ક તમારું સિમ્યુલેટેડ લોકેશન જોઈ શકે છે. તમે અટકશો તો હું હાલ પૂછીશ."],
[/Calling you now — act natural, this is your exit\./,"अभी कॉल कर रहा हूँ — सामान्य रहें, यह आपका निकलने का बहाना है।","હમણાં કૉલ કરું છું — સામાન્ય રહો, આ તમારું નીકળવાનું બહાનું છે."],
[/Story saved as a keepsake card with an illustration\. Add the full story in the workspace below\./,"कहानी चित्र के साथ यादगार कार्ड के रूप में सहेजी गई। पूरी कहानी नीचे वर्कस्पेस में जोड़ें।","વાર્તા ચિત્ર સાથે યાદગાર કાર્ડ તરીકે સાચવી. આખી વાર્તા નીચે વર્કસ્પેસમાં ઉમેરો."],
[/Your summary and self-quiz are ready\. Revise tonight and again in the morning\./,"आपका सारांश और क्विज़ तैयार है। आज रात और फिर सुबह दोहराएँ।","તમારો સારાંશ અને ક્વિઝ તૈયાર છે. આજે રાત્રે અને ફરી સવારે ફરી જુઓ."],
[/Here is your fun day card, plus a real plan for today\. Lucky colour is entertainment — the plan is the magic\./,"यह रहा आपका मज़ेदार डे कार्ड, साथ में आज का असली प्लान। भाग्यशाली रंग मनोरंजन है — प्लान ही जादू है।","આ રહ્યું તમારું મજેદાર ડે કાર્ડ, સાથે આજનો સાચો પ્લાન. શુભ રંગ મનોરંજન છે — પ્લાન જ જાદુ છે."],
[/Paste the suspicious message and I will check it\./,"संदिग्ध संदेश पेस्ट करें, मैं उसकी जाँच करूँगा।","શંકાસ્પદ સંદેશ પેસ્ટ કરો, હું એની તપાસ કરીશ."],
[/Opening (.+) for you\./,"आपके लिए $1 खोल रहा हूँ।","તમારા માટે $1 ખોલી રહ્યો છું."],
[/Today is (.+)\. The time is (.+)\./,"आज $1 है। समय $2 है।","આજે $1 છે. સમય $2 છે."],
[/The answer is (.+)\./,"जवाब है $1।","જવાબ છે $1."],
[/Division by zero is not possible\./,"शून्य से भाग संभव नहीं है।","શૂન્યથી ભાગાકાર શક્ય નથી."]
];
function translateText(text,lang){
  if(!text||lang==="en"||!LANGS[lang])return text||"";
  var out=String(text),idx=lang==="hi"?1:2;
  SAY_RULES.forEach(function(r){out=out.replace(r[0],r[idx])});
  PHRASES.forEach(function(ph){if(out.indexOf(ph[0])>=0)out=out.split(ph[0]).join(ph[idx])});
  return out;
}
function translateHTML(html,lang){
  if(!html||lang==="en")return html||"";
  var div=document.createElement("div");div.innerHTML=html;
  var walker=document.createTreeWalker(div,NodeFilter.SHOW_TEXT),nodes=[],n;
  while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(function(node){
    if(node.parentNode&&node.parentNode.closest&&node.parentNode.closest("pre,code"))return;
    node.nodeValue=translateText(node.nodeValue,lang);
  });
  return div.innerHTML;
}
function stripText(html){var d=document.createElement("div");d.innerHTML=html||"";return (d.textContent||"").replace(/\s+/g," ").trim()}

/* ---------- tools registry ---------- */
var TOOLS=[
 {id:"document",name:"Document Agent",desc:"Circular, notice or form → simple explanation + deadline, in Gujarati / Hindi / English.",try:"“explain this circular”"},
 {id:"letter",name:"Voice / Letter Agent",desc:"Speak rough Gujarati/Hindi → proper English application, NOC, leave letter.",try:"“write NOC letter”"},
 {id:"photo",name:"Photo Studio",desc:"Text → AI photo, passport, professional look, old-photo restore, shop poster — edit & download.",try:"“generate photo of a sunset”"},
 {id:"story",name:"Family Story Keeper",desc:"Grandparents’ voice stories → keepsake card with illustration, saved forever.",try:"“save dada’s story”"},
 {id:"khata",name:"Khata / Expense",desc:"Voice expense, udhaar book, bill entries — one ledger, always totalled.",try:"“spent 200 on food”"},
 {id:"health",name:"Health Reminder",desc:"Medicine photo → reminder schedule in your language. Reminds, never diagnoses.",try:"“remind BP tablet 8 am”"},
 {id:"study",name:"Study Agent",desc:"Notes photo/text → summary, key terms and a self-quiz for exam night.",try:"“quiz me on my notes”"},
 {id:"scam",name:"Scam Shield",desc:"Suspicious SMS or link → risk verdict before you tap. Like that fake e-challan.",try:"“check this sms”"},
 {id:"sos",name:"Silent SOS / Safe Walk",desc:"Live location to a trusted person, fake call exit, silent SOS hold, stopped alert.",try:"“start safe walk”"},
 {id:"mood",name:"Mood City Explorer",desc:"Mood + budget → spot, food, song vibe and route for your evening.",try:"“I am sad, budget 200”"},
 {id:"astro",name:"Astrology + Life Planner",desc:"Fun kundli-style card + a real daily plan from your habits and goals. Honest version.",try:"“my lucky colour today?”"}
];
var TOOL_ICONS={document:"file",letter:"pen",photo:"camera",story:"book",khata:"wallet",health:"pill",study:"grad",scam:"shield",sos:"lifebuoy",mood:"compass",astro:"sparkles"};
function icon(name,cls){return '<svg class="ic '+(cls||"")+'" aria-hidden="true"><use href="#i-'+name+'"></use></svg>'}
var grid=$("toolGrid");
TOOLS.forEach(function(t){
  var b=document.createElement("button");b.type="button";b.className="tool-item";b.dataset.tool=t.id;
  b.innerHTML=icon(TOOL_ICONS[t.id]||"sparkles")+'<span>'+esc(t.name)+'</span>';
  b.title=t.desc+" Try: "+t.try;
  b.addEventListener("click",function(){openTool(t.id,true);closeSidebar()});
  grid.appendChild(b);
});
function toolById(id){return TOOLS.filter(function(x){return x.id===id})[0]||null}
function openTool(id,openWs){
  if(!toolById(id))id="photo";
  currentTool=id;
  $("workspace").classList.toggle("photo-wide",id==="photo");
  document.querySelectorAll(".panel").forEach(function(p){p.classList.toggle("open",p.id==="panel-"+id)});
  document.querySelectorAll(".tool-item").forEach(function(c){c.classList.toggle("active",c.dataset.tool===id)});
  var t=toolById(id);
  if(t){$("wsTitle").textContent=t.name;$("wsHint").textContent=t.desc}
  if(openWs){
    $("workspace").classList.add("open");$("scrim").classList.add("on");workspaceOpen=true;
    document.title=(t?t.name:"Tool")+" · Orbit AI";
    if(location.hash!=="#tool="+id){try{history.pushState(null,"","#tool="+id)}catch(e){location.hash="tool="+id}}
  }else{
    workspaceOpen=$("workspace").classList.contains("open");
    if(workspaceOpen&&location.hash!=="#tool="+id){try{history.replaceState(null,"","#tool="+id)}catch(e){}}
    if(workspaceOpen&&t)document.title=t.name+" · Orbit AI";
  }
  saveState();
}
function closeWorkspace(pushHash){
  $("workspace").classList.remove("open");workspaceOpen=false;
  document.title="Orbit AI — Many tools. One orbit. | Multi-Task Impact Agent";
  if(!$("sidebar").classList.contains("open"))$("scrim").classList.remove("on");
  if(pushHash!==false&&location.hash.indexOf("#tool=")===0){try{history.pushState(null,"","#home")}catch(e){location.hash="home"}}
  saveState();
}
window.addEventListener("hashchange",function(){
  var m=location.hash.match(/^#tool=([a-z]+)$/);
  if(m&&toolById(m[1]))openTool(m[1],true);
  else if(location.hash==="#home"||location.hash===""){closeWorkspace(false);closeSidebar()}
});
openTool("photo",false);

/* ---------- install banner ---------- */


/* ---------- agent diary ---------- */
var logCount=0;
function logTool(tool,detail){
  var ul=$("toolLog");
  if(logCount===0)ul.innerHTML="";
  logCount++;
  var li=document.createElement("li");
  var time=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"});
  li.innerHTML='<span class="t">'+time+'</span><span><span class="tool">'+esc(tool)+'</span> '+esc(detail||"")+'</span><span class="done">✓ done</span>';
  ul.prepend(li);
  while(ul.children.length>9)ul.removeChild(ul.lastChild);
}

/* ---------- voice: TTS + STT ---------- */
var talkMode=false,autoListen=false,recognition=null,listening=false,speakingBtn=null;
function pickVoice(langCode){
  if(!("speechSynthesis" in window))return null;
  var vs=window.speechSynthesis.getVoices()||[];
  if(!vs.length)return null;
  var want=(langCode||"en-IN").toLowerCase(),base=want.slice(0,2);
  function find(fn){return vs.filter(fn)[0]||null}
  return find(function(v){return v.lang&&v.lang.toLowerCase()===want})
      || find(function(v){return v.lang&&v.lang.toLowerCase().indexOf(base+"-")===0})
      || find(function(v){return v.lang&&v.lang.toLowerCase()===base})
      || (base==="en"?find(function(v){return v.lang&&v.lang.toLowerCase().indexOf("en")===0}):null)
      || null; /* never fall back to a random (wrong-language) voice */
}
function stopSpeaking(){
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  $("wave").classList.remove("on");
  if(speakingBtn){speakingBtn.classList.remove("speaking");
    var lbl=speakingBtn.querySelector("span");if(lbl)lbl.textContent=LANGS[speakingBtn.closest(".msg")?speakingBtn.closest(".msg").dataset.lang||currentLang:currentLang].speak;
    speakingBtn=null;}
}
function speak(text,lang,force,btn){
  if(!force&&!talkMode)return;
  if(!("speechSynthesis" in window)){if(force)toast("Voice playback is not available in this browser.");return}
  stopSpeaking();
  var clean=String(text||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,500);
  if(!clean)return;
  var useLang=LANGS[lang]?lang:currentLang;
  var u=new SpeechSynthesisUtterance(clean);
  u.lang=LANGS[useLang].tts;
  var v=pickVoice(u.lang);if(v)u.voice=v;
  u.rate=0.98;
  if(btn){speakingBtn=btn;btn.classList.add("speaking");var l=btn.querySelector("span");if(l)l.textContent=LANGS[useLang].stop}
  u.onstart=function(){$("wave").classList.add("on")};
  u.onend=u.onerror=function(){
    $("wave").classList.remove("on");
    if(speakingBtn===btn&&btn){btn.classList.remove("speaking");var l2=btn.querySelector("span");if(l2)l2.textContent=LANGS[useLang].speak;speakingBtn=null}
    if(autoListen&&talkMode&&!force)setTimeout(startListening,450);
  };
  try{window.speechSynthesis.speak(u)}catch(e){$("wave").classList.remove("on")}
}
if("speechSynthesis" in window){
  window.speechSynthesis.getVoices();
  if(window.speechSynthesis.addEventListener)window.speechSynthesis.addEventListener("voiceschanged",function(){window.speechSynthesis.getVoices()});
}
$("talkToggle").addEventListener("click",function(){
  talkMode=!talkMode;this.setAttribute("aria-pressed",talkMode);
  this.classList.toggle("on",talkMode);saveState();
  if(talkMode){toast("Talk mode on — Orbit will speak replies aloud in "+LANGS[currentLang].label+".");speak(GREETING[currentLang],currentLang,true)}
  else stopSpeaking();
});
$("autoListenToggle").addEventListener("click",function(){
  autoListen=!autoListen;this.setAttribute("aria-pressed",autoListen);saveState();
  toast(autoListen?"Auto-listen on — after each reply, Orbit listens again.":"Auto-listen off.");
});
$("stopSpeakBtn").addEventListener("click",function(){stopSpeaking();toast("Voice stopped.")});
function startListening(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("Voice input needs Chrome/Edge — typing works everywhere.");var vn=$("voiceNote");vn.textContent="Speech recognition is not available in this browser. Try Chrome, or just type.";vn.hidden=false;return}
  if(listening)return;
  stopSpeaking();
  recognition=new SR();recognition.lang=LANGS[currentLang].tts;recognition.interimResults=true;recognition.continuous=false;
  var finalText="",voiceFailed=false;
  recognition.onstart=function(){listening=true;$("micBtn").classList.add("listening");$("chatInput").placeholder="Listening… speak now ("+LANGS[currentLang].label+")"};
  recognition.onresult=function(e){
    var interim="";
    for(var i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal)finalText+=e.results[i][0].transcript;else interim+=e.results[i][0].transcript;
    }
    $("chatInput").value=(finalText+interim).trim();autosize();updateSend();
  };
  recognition.onerror=function(e){
    voiceFailed=true;
    var msgs={"not-allowed":"Microphone permission denied — allow mic access in your browser, or type instead.",
      "service-not-allowed":"Microphone is blocked in this browser — typing works everywhere.",
      "no-speech":"Didn't hear anything — tap the mic and speak again.",
      "audio-capture":"No microphone found — check your mic, or type instead.",
      "network":"Voice service needs internet — check your connection, or type instead.",
      "aborted":"Listening stopped."};
    if(e.error!=="aborted")toast(msgs[e.error]||("Mic error: "+e.error+" — typing still works."));
    if(autoListen){autoListen=false;$("autoListenToggle").setAttribute("aria-pressed","false");saveState()}
  };
  recognition.onend=function(){
    listening=false;$("micBtn").classList.remove("listening");
    $("chatInput").placeholder="Message Orbit";
    var v=$("chatInput").value.trim();
    if(v&&!voiceFailed)sendChat(v);
    else{autosize();updateSend()}
  };
  try{recognition.start()}catch(e){listening=false;$("micBtn").classList.remove("listening");toast("Could not start the mic — try again or type.")}
}
$("micBtn").addEventListener("click",function(){
  if(listening&&recognition){recognition.stop();return}
  startListening();
});

/* ---------- shared tool logic ---------- */
function findDates(text){
  var out=[],m;
  var re=/(\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4})/gi;
  while((m=re.exec(text))!==null)out.push(m[0]);
  return out;
}
function findMoney(text){
  var out=[],m,re=/(?:Rs\.?|₹|INR)\s?[\d,]+(?:\.\d+)?/gi;
  while((m=re.exec(text))!==null)out.push(m[0]);
  return out;
}
function docExplain(text,lang){
  if(!text||!text.trim())return{html:"<h4>Explanation</h4><p>Paste the circular or notice text first, then tap Explain.</p>",dates:[],money:[],topic:"notice"};
  var dates=findDates(text),money=findMoney(text),low=text.toLowerCase();
  var topicKey=/internship/.test(low)?"internship":/exam|test/.test(low)?"exam":/fee|payment/.test(low)?"fees":/admission/.test(low)?"admission":"notice";
  var submit=/submit|apply|portal|register/.test(low);
  var dict={
    en:{h:"Simple explanation",what:"This is about: ",dead:"Deadline found",money:"Money mentioned",act:"What you must do",none:"No clear date found — check the original paper.",tip:"Tip: take a photo of the original and keep it safe.",
      topics:{internship:"internship",exam:"exam",fees:"fees/payment",admission:"admission",notice:"official notice"},
      action:submit?"You must submit/apply (online portal mentioned).":"Read carefully and keep a copy."},
    hi:{h:"सरल भाषा में समझाया",what:"यह इस बारे में है: ",dead:"आखिरी तारीख",money:"पैसे का उल्लेख",act:"आपको क्या करना है",none:"कोई साफ तारीख नहीं मिली — मूल कागज़ देखें।",tip:"सलाह: मूल कागज़ की फोटो लेकर सुरक्षित रखें।",
      topics:{internship:"इंटर्नशिप",exam:"परीक्षा",fees:"फीस/भुगतान",admission:"प्रवेश",notice:"आधिकारिक सूचना"},
      action:submit?"आपको ऑनलाइन पोर्टल पर जमा/आवेदन करना है।":"ध्यान से पढ़ें और एक प्रति संभाल कर रखें।"},
    gu:{h:"સરળ ભાષામાં સમજાવ્યું",what:"આ આ વિશે છે: ",dead:"છેલ્લી તારીખ",money:"પૈસાનો ઉલ્લેખ",act:"તમારે શું કરવાનું છે",none:"કોઈ સ્પષ્ટ તારીખ મળી નથી — મૂળ કાગળ જુઓ.",tip:"ટિપ: મૂળ કાગળનો ફોટો લઈને સાચવી રાખો.",
      topics:{internship:"ઇન્ટર્નશિપ",exam:"પરીક્ષા",fees:"ફી/ચુકવણી",admission:"પ્રવેશ",notice:"સત્તાવાર સૂચના"},
      action:submit?"તમારે ઓનલાઇન પોર્ટલ પર સબમિટ/અરજી કરવાની છે.":"ધ્યાનથી વાંચો અને એક નકલ સાચવી રાખો."}
  };
  var L=dict[lang]||dict.en,topic=L.topics[topicKey];
  var html="<h4>"+L.h+"</h4><p>"+L.what+"<b>"+esc(topic)+"</b>.</p><ul>"+
    "<li><b>"+L.dead+":</b> "+(dates.length?esc(dates.join(", "))+" &nbsp;<span class='stamp bad'>deadline</span>":L.none)+"</li>"+
    (money.length?"<li><b>"+L.money+":</b> "+esc(money.join(", "))+"</li>":"")+
    "<li><b>"+L.act+":</b> "+esc(L.action)+"</li></ul><p>"+L.tip+"</p>";
  return{html:html,dates:dates,money:money,topic:topic};
}
function makeLetter(type,name,rough){
  var today=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
  var subjects={noc:"Request for No Objection Certificate (NOC) for Internship",
    internship:"Application for Internship Opportunity",
    leave:"Application for Leave",
    complaint:"Complaint Regarding an Issue Requiring Attention"};
  var bodies={
    noc:"I respectfully request a No Objection Certificate from the institute to undertake an internship as part of my Semester 8 curriculum. The internship will be for a duration of three months, and I assure you that I will follow all institute rules and submit the required reports on completion.",
    internship:"I wish to apply for the internship opportunity. I am a final-year B.E. Computer Engineering student with skills in React, Python, databases and AI/ML fundamentals, and I am eager to contribute while learning from your team over the internship period.",
    leave:"I respectfully request leave for the period mentioned. I will complete all pending work before leaving and will catch up on any missed classes/assignments immediately after returning.",
    complaint:"I wish to bring to your kind notice an issue that needs attention. I request you to please look into the matter at the earliest and take suitable action. I shall be grateful for your support."};
  return "Date: "+today+"\n\nTo,\nThe Principal / Head of Department,\nShree Swaminarayan Institute of Technology (SSIT)\n\nSubject: "+subjects[type]+"\n\nRespected Sir/Madam,\n\n"+bodies[type]+
    ""+
    "\n\nI shall be highly grateful for your kind approval.\n\nYours faithfully,\n"+(name||"Your Name")+"\nB.E. Computer Engineering, Semester 8";
}
function scamCheck(text){
  if(!text||!text.trim())return{html:"<h4>Scam Shield verdict</h4><p>Paste the suspicious message first — then tap Check.</p>",score:0,verdict:"No message to check"};
  var low=text.toLowerCase(),flags=[],score=0;
  function hit(cond,label,pts){if(cond){flags.push(label);score+=pts}}
  hit(/https?:\/\/|www\.|bit\.ly|ln\.run|tinyurl|\.xyz|\.top|\.click/.test(low),"Contains a link — check where it really goes",25);
  hit(/otp|pin|cvv|password/.test(low),"Asks for OTP / PIN / password — real banks NEVER do this",35);
  hit(/immediately|urgent|24 hours|within \d+ (hour|minute)|last chance|blocked|suspended|court|arrest/.test(low),"Urgency / fear pressure (“immediately”, “court”, “blocked”)",20);
  hit(/challan|kyc|bank account|refund|lottery|prize|winner|free money/.test(low),"Classic bait topic (challan / KYC / prize / refund)",15);
  hit(/pay|payment|transfer|upi/.test(low),"Pushes you to pay or transfer money",15);
  hit(/dear customer|dear user/.test(low),"Generic greeting, not your real name",10);
  score=Math.min(100,score);
  var verdict=score>=50?{t:"High risk — likely scam",c:"bad"}:score>=25?{t:"Suspicious — be careful",c:"warn"}:{t:"Looks safer — still verify",c:"good"};
  var html="<h4>Scam Shield verdict</h4><p><span class='stamp "+verdict.c+"'>"+verdict.t+"</span></p>"+
    "<p><b>Risk score: "+score+" / 100</b></p>"+
    (flags.length?"<ul>"+flags.map(function(f){return "<li>"+esc(f)+"</li>"}).join("")+"</ul>":"<p>No common danger signs found.</p>")+
    "<p><b>Safe step:</b> do not tap the link, do not share OTP. Type the official website yourself (e.g. echallan.parivahan.gov.in) or call the official number on your card.</p>";
  return{html:html,score:score,verdict:verdict.t};
}
var MOOD_DATA={
  gandhinagar:{
    sad:{spot:"Sarita Udyan, Sector 9 — quiet green corner by the water",food:"Hot masala chai + bun maska at a Sector 21 tea stall",song:"Slow old Bollywood / Arijit unplugged playlist",route:"Auto to Sector 9 → slow walk → chai → sit till the sky changes colour"},
    happy:{spot:"Indroda Nature Park — dinosaur park & zoo loop",food:"Gujarati thali treat near GH-5 circle",song:"Upbeat Garba-pop + 90s dance hits",route:"Bus/auto to Indroda → park loop → thali → ice-cream walk"},
    bored:{spot:"Akshardham surroundings + Sector 21 market browse",food:"Dabeli + cold drink at Sector 21",song:"Indie discovery playlist — one new artist",route:"Market window-shopping → dabeli → bookstall hunt"},
    stressed:{spot:"Children’s Park / Sector 28 garden — barefoot grass time",food:"Light khichdi + chaas, nothing heavy",song:"Instrumental bansuri / lo-fi rain sounds",route:"Garden → 20-min no-phone walk → chaas → early home"},
    celebrate:{spot:"Mahatma Mandir lawns at golden hour + photos",food:"Paneer tikka + mocktail dinner, Sector 21",song:"Your top-10 celebration playlist, loud",route:"Golden-hour photos → dinner → dessert walk"}
  },
  ahmedabad:{
    sad:{spot:"Sabarmati Riverfront, quiet stretch near Usmanpura",food:"Kulhad chai + maska bun, riverfront stall",song:"Slow ghazals / Prateek Kuhad",route:"Metro to riverfront → sit by the water → chai → slow walk back"},
    happy:{spot:"Kankaria Lake — lakefront round + toy train view",food:"Manek Chowk evening snacks",song:"Garba-pop party mix",route:"Kankaria round → Manek Chowk food street → kulfi"},
    bored:{spot:"Law Garden night market browse",food:"Sev puri + gola at Law Garden",song:"New indie / hip-hop discovery",route:"Market hunt → street food → gola on the walk home"},
    stressed:{spot:"Parimal Garden morning-evening green reset",food:"Light soup + grilled sandwich, CG Road",song:"Lo-fi + rain, phone on silent",route:"Garden walk → light dinner → bookshop browse"},
    celebrate:{spot:"Riverfront Atal Bridge lights + photos",food:"Sizzler / North Indian dinner, CG Road",song:"Celebration top-10, full volume",route:"Bridge lights → dinner → ice-cream at Manek Chowk"}
  }
};
function moodPlan(mood,budget,city){
  var d=(MOOD_DATA[city]||MOOD_DATA.gandhinagar)[mood]||MOOD_DATA.gandhinagar.sad;
  var travel=Math.round(budget*0.25),food=Math.round(budget*0.5),treat=budget-travel-food;
  var html="<h4>Your "+esc(mood)+" evening in "+(city==="ahmedabad"?"Ahmedabad":"Gandhinagar")+" — ₹"+budget+"</h4><ul>"+
    "<li><b>Spot:</b> "+esc(d.spot)+"</li>"+
    "<li><b>Food:</b> "+esc(d.food)+"</li>"+
    "<li><b>Song vibe:</b> "+esc(d.song)+"</li>"+
    "<li><b>Route:</b> "+esc(d.route)+"</li></ul>"+
    "<p><b>Budget split:</b> travel ₹"+travel+" · food ₹"+food+" · treat/dessert ₹"+treat+" = <b>₹"+budget+" total ✓ within budget</b></p>";
  return{html:html,spot:d.spot};
}
function studyPack(text){
  if(!text||text.trim().length<25)return "<h4>Summary &amp; quiz</h4><p>Paste a few lines of notes first (at least a short paragraph), then tap Summarise.</p>";
  var sentences=text.replace(/\s+/g," ").split(/(?<=[.!?])\s+/).filter(function(s){return s.trim().length>12});
  if(!sentences.length)sentences=[text.trim()];
  var words=text.toLowerCase().replace(/[^a-z\s]/g,"").split(/\s+/);
  var stop={the:1,and:1,for:1,with:1,that:1,this:1,from:1,are:1,was:1,into:1,mainly:1,using:1,used:1};
  var freq={};words.forEach(function(w){if(w.length>4&&!stop[w])freq[w]=(freq[w]||0)+1});
  var terms=Object.keys(freq).sort(function(a,b){return freq[b]-freq[a]}).slice(0,6);
  var quiz=sentences.slice(0,3).map(function(s,i){
    var term=terms[i]||"_____";
    var q=term==="_____"?s:s.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i"),"__________");
    return "<li>"+esc(q)+"<br><span class='hand' style='color:var(--maroon);font-size:1.2rem'>answer: "+esc(term)+"</span></li>";
  }).join("");
  return "<h4>Quick summary</h4><p>"+esc(sentences.slice(0,2).join(" "))+"</p>"+
    (terms.length?"<p><b>Key terms:</b> "+terms.map(esc).join(" · ")+"</p>":"")+
    "<h4>Self-quiz (cover the answers)</h4><ol>"+quiz+"</ol>"+
    "<p>Revise once tonight, once in the morning — spaced repetition beats re-reading.</p>";
}
var RASHI=["Mesha (Aries)","Vrishabha (Taurus)","Mithuna (Gemini)","Karka (Cancer)","Simha (Leo)","Kanya (Virgo)","Tula (Libra)","Vrishchika (Scorpio)","Dhanu (Sagittarius)","Makara (Capricorn)","Kumbha (Aquarius)","Meena (Pisces)"];
var NAKSHATRA=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
var COLORS=["Saffron orange","Deep teal","Marigold yellow","Maroon","Leaf green","Sky blue","Rose pink","Ivory white"];
function astroCard(dateStr,timeStr,place,goal,habits){
  var d=dateStr?new Date(dateStr+"T"+(timeStr||"12:00")):new Date();
  if(isNaN(d.getTime()))d=new Date();
  var rashi=RASHI[d.getMonth()]||RASHI[0];
  var start=new Date(d.getFullYear(),0,0);
  var doy=Math.floor((d-start)/86400000);
  var nak=NAKSHATRA[(doy+d.getHours())%27];
  var today=new Date();var seed=doy+today.getDate()*7+today.getMonth()*31;
  var color=COLORS[seed%COLORS.length],num=(seed%9)+1;
  var blocks=["<b>Morning:</b> "+(habits.indexOf("Early wake-up")>=0?"wake early, sunlight + water, plan the day on paper.":"slow start, water + sunlight, write today’s top-3.")];
  if(habits.indexOf("Exercise / walk")>=0)blocks.push("<b>Body:</b> 30-min walk/exercise before screens take over.");
  blocks.push("<b>Main goal block (90 min, phone away):</b> "+esc(goal||"your most important task"));
  if(habits.indexOf("Study block")>=0)blocks.push("<b>Study block:</b> 45 min focused + 10 min recall writing.");
  if(habits.indexOf("Family time")>=0)blocks.push("<b>Family:</b> chai together, ask one elder one story — save it in Story Keeper.");
  if(habits.indexOf("No phone 1 hour")>=0)blocks.push("<b>Digital detox:</b> 1 hour no phone before sleep.");
  blocks.push("<b>Night:</b> tick today’s wins, set tomorrow’s top-1, sleep on time.");
  return "<h4>Day card — entertainment + productivity</h4>"+
    "<p><span class='stamp warn'>fun only · no guaranteed predictions</span></p><ul>"+
    "<li><b>Rashi (style):</b> "+esc(rashi)+"</li>"+
    "<li><b>Nakshatra (style):</b> "+esc(nak)+"</li>"+
    "<li><b>Born:</b> "+esc(dateStr||"—")+" "+esc(timeStr||"")+", "+esc(place||"")+"</li>"+
    "<li><b>Lucky colour (fun):</b> "+esc(color)+" · <b>Lucky number (fun):</b> "+num+"</li></ul>"+
    "<h4>Your real plan for today</h4><ul>"+blocks.map(function(b){return "<li>"+b+"</li>"}).join("")+"</ul>"+
    "<p>The stars are decoration. This plan is the engine.</p>";
}

/* ---------- khata state ---------- */
var khata=[
 {amt:200,cat:"food",note:"chai + snacks"},
 {amt:500,cat:"udhaar",note:"Rameshbhai — to receive"},
 {amt:120,cat:"travel",note:"auto to college"}
];
function renderKhata(){
  var total=khata.reduce(function(s,e){return s+e.amt},0);
  $("khataTotal").textContent="₹"+total.toLocaleString("en-IN");
  $("khataList").innerHTML=khata.map(function(e,i){
    return "<li><span><b>"+esc(e.cat)+"</b>"+(e.note&&e.note!==e.cat?" — "+esc(e.note):"")+"</span><span class='amt'>₹"+e.amt+"</span>"+
      "<button type='button' class='del' data-del='"+i+"' aria-label='Delete entry'>✕</button></li>";
  }).join("")||"<li>No entries yet.</li>";
  var byCat={};khata.forEach(function(e){byCat[e.cat]=(byCat[e.cat]||0)+e.amt});
  var max=Math.max.apply(null,Object.values(byCat).concat([1]));
  $("khataBars").innerHTML=Object.keys(byCat).map(function(c){
    return "<div class='bar-row'><span>"+esc(c)+"</span><span class='bar'><i style='width:"+Math.round(byCat[c]/max*100)+"%'></i></span><span>₹"+byCat[c]+"</span></div>";
  }).join("");
  document.querySelectorAll("[data-del]").forEach(function(b){
    b.addEventListener("click",function(){khata.splice(+b.dataset.del,1);renderKhata();toast("Entry deleted.")});
  });
  saveState();
  return total;
}
function addKhata(amt,cat,note){
  khata.unshift({amt:amt,cat:cat||"general",note:note||cat||"entry"});
  return renderKhata();
}
renderKhata();
$("khataAdd").addEventListener("click",function(){
  var v=$("khataQuick").value.trim();if(!v){toast("Type like: 200 food chai");return}
  var p=parseExpense(v);if(!p){toast("Start with amount — e.g. 200 food chai");return}
  addKhata(p.amt,p.cat,p.note);$("khataQuick").value="";
  logTool("Khata","₹"+p.amt+" "+p.cat);toast("Added ₹"+p.amt+" to khata ✓");
});
function parseExpense(text){
  var m=String(text||"").match(/(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/i);if(!m)return null;
  var amt=Math.round(parseFloat(m[1].replace(/,/g,""))*(m[2]?1000:1));
  if(!amt||amt<=0||amt>10000000)return null;
  var low=text.toLowerCase();
  var cat=/food|chai|eat|lunch|dinner|snack|hotel|restaurant/.test(low)?"food":
    /travel|auto|bus|petrol|fuel|cab|rickshaw/.test(low)?"travel":
    /udhaar|loan|borrow|receive/.test(low)?"udhaar":
    /bill|recharge|electric|mobile/.test(low)?"bills":
    /book|study|fees|college/.test(low)?"study":"general";
  var note=text.replace(/\b(spent|paid|rs\.?|on|for)\b/gi,"").replace(/₹/g,"").replace(/\d[\d,]*(?:\.\d+)?\s*k?\b/i,"").replace(/\s+/g," ").trim()||cat;
  return{amt:amt,cat:cat,note:note};
}

/* ---------- health state ---------- */
var meds=[{name:"BP tablet",time:"08:00",freq:"Daily"},{name:"Vitamin D",time:"13:00",freq:"Weekly"}];
function renderMeds(){
  meds.sort(function(a,b){return a.time.localeCompare(b.time)});
  $("medList").innerHTML=meds.map(function(m,i){
    return "<li><span><b>"+esc(m.name)+"</b> · "+esc(m.freq)+"</span><span class='amt'>"+esc(m.time)+"</span>"+
      "<button type='button' class='del' data-med='"+i+"' aria-label='Delete reminder'>✕</button></li>";
  }).join("")||"<li>No reminders yet.</li>";
  document.querySelectorAll("[data-med]").forEach(function(b){
    b.addEventListener("click",function(){meds.splice(+b.dataset.med,1);renderMeds()});
  });
  if(!meds.length){
    $("medNext").innerHTML="<h4>Next dose</h4><p>No reminders yet — add a medicine above.</p>";
  }else{
    var now=new Date();var cur=("0"+now.getHours()).slice(-2)+":"+("0"+now.getMinutes()).slice(-2);
    var next=meds.filter(function(m){return m.time>cur})[0]||meds[0];
    $("medNext").innerHTML="<h4>Next dose</h4><p><b>"+esc(next.name)+"</b> at <b>"+esc(next.time)+"</b> ("+esc(next.freq)+")"+(next.time<=cur?" — tomorrow":" — today")+".</p><p>Orbit will remind gently. It never changes dose or diagnosis.</p>";
  }
  saveState();
}
renderMeds();
$("medAdd").addEventListener("click",function(){
  var name=$("medName").value.trim(),time=$("medTime").value;
  if(!name||!time){toast("Enter medicine name and time.");return}
  meds.push({name:name,time:time,freq:$("medFreq").value});renderMeds();
  logTool("Health Reminder",name+" "+time);toast("Reminder set: "+name+" at "+time+" ✓");
});

/* ---------- panel wiring ---------- */
$("docBtn").addEventListener("click",function(){
  if(!$("docText").value.trim()){toast("Paste the circular text first.");$("docText").focus();return}
  var r=docExplain($("docText").value,$("docLang").value);
  $("docOut").innerHTML=r.html;logTool("Document Agent","explained · deadline "+(r.dates[0]||"—"));
});
$("letterBtn").addEventListener("click",function(){
  var letter=makeLetter($("letterType").value,$("letterName").value.trim(),$("letterRough").value.trim());
  $("letterOut").innerHTML="<h4>Your letter</h4><pre id='letterText'>"+esc(letter)+"</pre>";
  logTool("Letter Agent",$("letterType").value);
});
$("letterCopy").addEventListener("click",function(){
  var el=$("letterText");if(!el){toast("Write the letter first.");return}
  copyText(el.textContent,"Letter copied ✓");
});
function renderStory(){
  var who=$("storyWho").value.trim(),title=$("storyTitle").value.trim(),text=$("storyText").value.trim();
  var words=text.split(/\s+/).filter(Boolean).length;
  $("storyOut").innerHTML="<div class='story-card'><img src='assets/img-3910ef4e75.svg' alt='Illustration of a grandfather telling a story to grandchildren under a banyan tree'>"+
    "<div class='body'><div class='meta'>told by "+esc(who)+"</div><h4>"+esc(title)+"</h4><p>"+esc(text)+"</p>"+
    "<p class='mono'>"+words+" words · "+Math.max(1,Math.round(words/130))+" min read · saved to family timeline (demo)</p>"+
    "<div class='card-brand'>Orbit AI by Tirth Darji</div></div></div>";
  return{who:who,title:title};
}
$("storyBtn").addEventListener("click",function(){
  if(!$("storyText").value.trim()){toast("Write or dictate the story first.");$("storyText").focus();return}
  var s=renderStory();logTool("Story Keeper",s.title);toast("Story card saved ✓")});
renderStory();
$("studyBtn").addEventListener("click",function(){
  if($("studyText").value.trim().length<25){toast("Paste a few lines of notes first.");$("studyText").focus();return}
  $("studyOut").innerHTML=studyPack($("studyText").value);logTool("Study Agent","summary + quiz");
});
$("scamBtn").addEventListener("click",function(){
  if(!$("scamText").value.trim()){toast("Paste the suspicious message first.");$("scamText").focus();return}
  var r=scamCheck($("scamText").value);$("scamOut").innerHTML=r.html;
  logTool("Scam Shield","risk "+r.score+"/100");
});

/* photo studio — canvas renderer: preview and download are the same drawing */
var photoStyle="passport",photoURL=null,photoDataURL=null,photoIsSample=true,photoBg="#ffffff";
var photoIsGenerated=false,aiStyle="realistic",aiAspect="square",aiGenBusy=false,aiLastGen=null;
var photoAdj={bright:100,contrast:100,sat:100,zoom:100,x:0,y:0};
var photoSource=null,photoSourceReady=false,photoGenBusy=false;
var styleMeta={
  passport:{tag:"Passport · 35×45mm",cap:"Clean 35×45 crop on a plain frame — centre your face with Zoom and Move.",img:"assets/img-75fb0d2463.svg",w:700,h:900,pad:34,bright:1.06,contrast:1.05,sat:1.02,sepia:0},
  professional:{tag:"Professional · LinkedIn-ready",cap:"Bright, sharp, confident — profile-photo look with a teal finish.",img:"assets/img-75fb0d2463.svg",w:800,h:1000,pad:0,bright:1.04,contrast:1.09,sat:1.13,sepia:0},
  restore:{tag:"Restored · colour revived",cap:"Faded colours brought back, contrast and warmth repaired.",img:"assets/img-3910ef4e75.svg",w:800,h:1000,pad:30,bright:1.09,contrast:1.16,sat:1.38,sepia:0.10},
  poster:{tag:"Poster · shop / event",cap:"Your words on a bold shop poster — edit the poster text and Generate.",img:"assets/img-4236bb7b2a.svg",w:800,h:1000,pad:0,bright:1.02,contrast:1.10,sat:1.22,sepia:0},
  product:{tag:"Product · clean background",cap:"Product centred on a clean square background, ready to share.",img:"assets/img-4236bb7b2a.svg",w:900,h:900,pad:64,bright:1.07,contrast:1.06,sat:1.09,sepia:0},
  generated:{tag:"AI Photo · from your words",cap:"Generated from your description — adjust it, restyle it, or Download PNG with watermark.",img:"assets/img-75fb0d2463.svg",w:1024,h:1024,pad:0,bright:1,contrast:1,sat:1,sepia:0}};
function photoError(msg){
  var el=$("photoError");
  if(msg){el.textContent=msg;el.hidden=false;toast(msg)}
  else{el.textContent="";el.hidden=true}
}
function photoStatus(msg){$("photoStatus").textContent=msg||""}
function loadPhotoSource(src,isSample,done){
  var img=new Image();
  img.onload=function(){
    photoSource=img;photoSourceReady=true;photoIsSample=!!isSample;
    renderPhoto();
    if(done)done(true,img);
  };
  img.onerror=function(){if(done)done(false,null)};
  img.src=src;
}
function drawPhoto(ctx,W,H,before){
  var m=styleMeta[photoStyle],s=W/m.w,pad=m.pad*s;
  var ix=pad,iy=pad,iw=W-pad*2,ih=H-pad*2;
  /* frame / background */
  if(photoStyle==="professional"&&!before){
    var g=ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,photoBg);g.addColorStop(1,"#0b3b36");
    ctx.fillStyle=g;
  }else ctx.fillStyle=before?"#e5e7eb":photoBg;
  ctx.fillRect(0,0,W,H);
  if(!photoSourceReady||!photoSource||!photoSource.naturalWidth)return;
  var nw=photoSource.naturalWidth,nh=photoSource.naturalHeight;
  var contain=(photoStyle==="product");
  var scale=(contain?Math.min(iw/nw,ih/nh):Math.max(iw/nw,ih/nh))*(photoAdj.zoom/100);
  var dw=nw*scale,dh=nh*scale;
  var maxX=Math.max(0,(dw-iw)/2),maxY=Math.max(0,(dh-ih)/2);
  var dx=ix+(iw-dw)/2+(photoAdj.x/50)*maxX;
  var dy=iy+(ih-dh)/2+(photoAdj.y/50)*maxY;
  ctx.save();
  ctx.beginPath();ctx.rect(ix,iy,iw,ih);ctx.clip();
  var b=before?1:m.bright*(photoAdj.bright/100);
  var c=before?1:m.contrast*(photoAdj.contrast/100);
  var sat=before?1:m.sat*(photoAdj.sat/100);
  var sep=before?0:m.sepia;
  var useFilter=("filter" in ctx);
  if(useFilter)ctx.filter="brightness("+b+") contrast("+c+") saturate("+sat+")"+(sep?" sepia("+sep+")":"");
  ctx.drawImage(photoSource,dx,dy,dw,dh);
  if(useFilter)ctx.filter="none";
  if(!useFilter&&!before&&(b!==1||c!==1||sat!==1)){
    try{
      var id=ctx.getImageData(Math.max(0,ix),Math.max(0,iy),Math.min(iw,W),Math.min(ih,H)),d=id.data;
      for(var i=0;i<d.length;i+=4){
        var r=d[i]*b,gg=d[i+1]*b,bb=d[i+2]*b;
        r=(r-128)*c+128;gg=(gg-128)*c+128;bb=(bb-128)*c+128;
        var grey=0.299*r+0.587*gg+0.114*bb;
        d[i]=grey+(r-grey)*sat;d[i+1]=grey+(gg-grey)*sat;d[i+2]=grey+(bb-grey)*sat;
      }
      ctx.putImageData(id,Math.max(0,ix),Math.max(0,iy));
    }catch(e){}
  }
  if(!before){
    if(photoStyle==="professional"){
      var vg=ctx.createRadialGradient(W/2,H*0.42,H*0.25,W/2,H*0.5,H*0.85);
      vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(4,32,29,0.38)");
      ctx.fillStyle=vg;ctx.fillRect(ix,iy,iw,ih);
      ctx.fillStyle="#2dd4bf";ctx.fillRect(0,H-14*s,W,14*s);
    }
    if(photoStyle==="restore"){
      var rg=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.8);
      rg.addColorStop(0,"rgba(0,0,0,0)");rg.addColorStop(1,"rgba(80,50,10,0.22)");
      ctx.fillStyle=rg;ctx.fillRect(ix,iy,iw,ih);
    }
    if(photoStyle==="poster"){
      ctx.fillStyle="#0f766e";ctx.fillRect(0,0,W,16*s);
      var pg=ctx.createLinearGradient(0,H*0.62,0,H);
      pg.addColorStop(0,"rgba(6,24,22,0)");pg.addColorStop(1,"rgba(6,24,22,0.88)");
      ctx.fillStyle=pg;ctx.fillRect(0,H*0.62,W,H*0.38);
      ctx.fillStyle="#ffffff";ctx.textAlign="center";
      ctx.font="700 "+Math.round(46*s)+"px Inter, Arial, sans-serif";
      var text=($("photoText").value.trim()||"Your Shop Name"),words=text.split(/\s+/),lines=[],line="";
      words.forEach(function(word){
        var test=line?line+" "+word:word;
        if(ctx.measureText(test).width>W*0.86&&line){lines.push(line);line=word}else line=test;
      });
      if(line)lines.push(line);
      lines=lines.slice(0,3);
      var startY=H-(lines.length*58*s)-64*s;
      lines.forEach(function(l,i){ctx.fillText(l,W/2,startY+i*58*s)});
    }
  }
  ctx.restore();
  if(!before&&photoStyle==="passport"){
    ctx.strokeStyle="rgba(0,0,0,0.18)";ctx.lineWidth=2*s;
    ctx.strokeRect(ix,iy,iw,ih);
  }
  if(!before){
    /* ownership watermark */
    ctx.font="600 "+Math.round(24*s)+"px Inter, Arial, sans-serif";ctx.textAlign="right";
    var wm="Orbit AI by Tirth Darji",wmW=ctx.measureText(wm).width;
    var wx=W-wmW-40*s,wy=H-52*s;
    ctx.fillStyle="rgba(0,0,0,0.42)";
    if(ctx.roundRect){ctx.beginPath();ctx.roundRect(wx,wy,wmW+26*s,38*s,19*s);ctx.fill()}
    else ctx.fillRect(wx,wy,wmW+26*s,38*s);
    ctx.fillStyle="rgba(255,255,255,0.95)";
    ctx.fillText(wm,W-27*s,H-26*s);
  }
}
function renderPhoto(){
  var m=styleMeta[photoStyle];
  [["photoCanvas",false],["photoBefore",true]].forEach(function(pair){
    var cv=$(pair[0]);
    if(cv.width!==m.w||cv.height!==m.h){cv.width=m.w;cv.height=m.h}
    drawPhoto(cv.getContext("2d"),m.w,m.h,pair[1]);
  });
}
function syncAdjUI(){
  var map=[["adjBright","bright","%"],["adjContrast","contrast","%"],["adjSat","sat","%"],["adjZoom","zoom","%"],["adjX","x",""],["adjY","y",""]];
  map.forEach(function(row){
    $(row[0]).value=photoAdj[row[1]];
    $(row[0]+"Val").textContent=photoAdj[row[1]]+row[2];
  });
}
function applyPhoto(){
  if(!styleMeta[photoStyle])photoStyle="passport";
  var frame=$("photoFrame");frame.dataset.style=photoStyle;
  document.querySelectorAll("#photoStyles button").forEach(function(x){
    x.setAttribute("aria-pressed",x.dataset.style===photoStyle?"true":"false");
  });
  document.querySelectorAll("#photoBg button").forEach(function(x){
    x.setAttribute("aria-pressed",x.dataset.bg===photoBg?"true":"false");
  });
  $("photoTag").textContent=styleMeta[photoStyle].tag;
  $("photoCaption").textContent=(photoIsGenerated?"AI-generated photo. ":photoIsSample?"Sample photo. ":"Your photo. ")+styleMeta[photoStyle].cap;
  if(photoStyle==="generated"){
    frame.dataset.aspect=aiAspect;
    frame.style.aspectRatio=styleMeta.generated.w+" / "+styleMeta.generated.h;
  }else{
    frame.removeAttribute("data-aspect");
    frame.style.aspectRatio="";
  }
  $("posterTextField").style.display=(photoStyle==="poster")?"":"none";
  syncAdjUI();
  if(photoIsSample){
    var want=styleMeta[photoStyle].img;
    if(!photoSourceReady||!photoSource||photoSource.getAttribute("data-sample")!==want){
      loadPhotoSource(want,true,function(ok){
        if(ok)photoSource.setAttribute("data-sample",want);
        else photoError("The sample photo could not load — upload your own photo instead.");
      });
      return;
    }
  }
  renderPhoto();
}
function setPhotoStyle(style){
  if(!styleMeta[style])return;
  photoStyle=style;applyPhoto();saveState();
}
document.querySelectorAll("#photoStyles button").forEach(function(b){
  b.addEventListener("click",function(){setPhotoStyle(b.dataset.style)});
});
document.querySelectorAll("#photoBg button").forEach(function(b){
  b.addEventListener("click",function(){photoBg=b.dataset.bg;applyPhoto();saveState()});
});
[["adjBright","bright"],["adjContrast","contrast"],["adjSat","sat"],["adjZoom","zoom"],["adjX","x"],["adjY","y"]].forEach(function(row){
  $(row[0]).addEventListener("input",function(){
    photoAdj[row[1]]=+this.value;syncAdjUI();renderPhoto();
  });
});
$("adjReset").addEventListener("click",function(){
  photoAdj={bright:100,contrast:100,sat:100,zoom:100,x:0,y:0};
  syncAdjUI();renderPhoto();saveState();photoStatus("Adjustments reset.");
});
$("baSlider").addEventListener("input",function(){
  var v=+this.value,frame=$("photoFrame");
  $("photoBefore").style.clipPath="inset(0 "+(100-v)+"% 0 0)";
  $("baLine").style.left=v+"%";
  frame.classList.toggle("comparing",v>0&&v<100);
  if(v>=100)frame.classList.add("comparing");
  if(v===0)frame.classList.remove("comparing");
});
function storePhotoCopy(img){
  try{
    var max=1024,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    var cv=document.createElement("canvas");
    cv.width=Math.max(1,Math.round(img.naturalWidth*scale));
    cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
    cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
    var url=cv.toDataURL("image/jpeg",0.85);
    if(url.length>420000)url=cv.toDataURL("image/jpeg",0.7);
    photoDataURL=(url.length<=460000)?url:null;
  }catch(e){photoDataURL=null}
}
function handlePhotoFile(f,fromCamera){
  if(!f)return;
  photoError("");
  var name=(f.name||"").toLowerCase();
  var okType=f.type&&f.type.indexOf("image/")===0;
  var okExt=/\.(jpe?g|png|webp|gif|bmp)$/.test(name);
  if(!okType&&!okExt){
    photoError("That file is not a photo. Please choose a JPG, PNG or WebP image.");
    return;
  }
  if(f.size===0){photoError("That photo file is empty — please choose another one.");return}
  if(f.size>15*1024*1024){
    photoError("That photo is too large ("+(f.size/1048576).toFixed(1)+" MB). Please choose one under 15 MB.");
    return;
  }
  var url=URL.createObjectURL(f);
  loadPhotoSource(url,false,function(ok,img){
    if(!ok){
      URL.revokeObjectURL(url);
      photoError("That photo could not be opened here (HEIC photos often fail). Please choose a JPG or PNG, or take a new photo.");
      return;
    }
    if(photoURL)URL.revokeObjectURL(photoURL);
    photoURL=url;photoIsGenerated=false;
    if(photoStyle==="generated")photoStyle="passport";
    storePhotoCopy(img);
    applyPhoto();
    openTool("photo",true);
    photoStatus((fromCamera?"Photo taken":"Photo loaded")+" ("+img.naturalWidth+"×"+img.naturalHeight+"). Pick a style, adjust, then Generate.");
    toast("Photo loaded — pick a style and Generate.");
    logTool("Photo Studio","photo loaded");
    saveState(true);
  });
}
$("photoFile").addEventListener("change",function(){
  handlePhotoFile(this.files&&this.files[0],false);this.value="";
});
$("photoCamera").addEventListener("change",function(){
  handlePhotoFile(this.files&&this.files[0],true);this.value="";
});
$("photoUploadBtn").addEventListener("click",function(){$("photoFile").click()});
$("photoCameraBtn").addEventListener("click",function(){$("photoCamera").click()});
$("photoSampleBtn").addEventListener("click",function(){
  photoError("");photoDataURL=null;photoIsSample=true;photoIsGenerated=false;photoSourceReady=false;
  if(photoStyle==="generated")photoStyle="passport";
  if(photoURL){URL.revokeObjectURL(photoURL);photoURL=null}
  applyPhoto();photoStatus("Sample photo loaded. Upload or take your own photo any time.");
  saveState(true);
});
var drop=$("photoDrop");
drop.addEventListener("click",function(){$("photoFile").click()});
drop.addEventListener("keydown",function(e){
  if(e.key==="Enter"||e.key===" "){e.preventDefault();$("photoFile").click()}
});
["dragenter","dragover"].forEach(function(ev){
  drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("drag")});
  document.addEventListener(ev,function(e){if(e.target===drop)e.preventDefault()});
});
["dragleave","drop"].forEach(function(ev){
  drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove("drag")});
});
drop.addEventListener("drop",function(e){
  var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(f)handlePhotoFile(f,false);
  else photoError("No photo was dropped — drag an image file here, or tap to upload.");
});
$("photoText").addEventListener("input",function(){if(photoStyle==="poster")renderPhoto()});
$("photoGen").addEventListener("click",function(){
  if(photoGenBusy)return;
  if(!photoSourceReady){photoError("Photo is still loading — wait a second and tap Generate again.");return}
  photoError("");photoGenBusy=true;
  var btn=$("photoGen"),dl=$("photoDownload"),box=$("photoProgress");
  var bar=$("photoProgressBar"),txt=$("photoProgressText");
  btn.disabled=true;dl.disabled=true;box.hidden=false;
  var steps=[["Reading your photo…",22],["Applying "+styleMeta[photoStyle].tag.split(" ·")[0]+" style…",55],["Framing and finishing…",84],["Done ✓",100]];
  var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var i=0;
  (function next(){
    if(i<steps.length){
      txt.textContent=steps[i][0];bar.style.width=steps[i][1]+"%";
      if(i===2)renderPhoto();
      i++;setTimeout(next,reduced?60:260);
    }else{
      renderPhoto();
      photoGenBusy=false;btn.disabled=false;dl.disabled=false;
      setTimeout(function(){box.hidden=true;bar.style.width="0"},reduced?100:600);
      photoStatus(styleMeta[photoStyle].tag+" ready. Drag the Before/After slider to compare, or Download PNG.");
      logTool("Photo Studio","generated "+photoStyle+" preview");
      toast("✦ "+styleMeta[photoStyle].tag+" generated");
      saveState(true);
    }
  })();
});
$("photoDownload").addEventListener("click",function(){
  if(photoGenBusy)return;
  if(!photoSourceReady||!photoSource||!photoSource.naturalWidth){
    photoError("Photo is still loading — wait a second and tap Download again.");return;
  }
  photoError("");
  var m=styleMeta[photoStyle],scale=1.5;
  var canvas=document.createElement("canvas");
  canvas.width=Math.round(m.w*scale);canvas.height=Math.round(m.h*scale);
  drawPhoto(canvas.getContext("2d"),canvas.width,canvas.height,false);
  var name=(photoStyle==="generated"?"orbit-ai-photo":"orbit-"+photoStyle)+"-by-tirth-darji.png";
  function done(){
    logTool("Photo Studio","downloaded "+photoStyle+" PNG");
    photoStatus("Downloaded "+name+" ("+canvas.width+"×"+canvas.height+") with the Orbit AI by Tirth Darji watermark.");
    toast("PNG downloaded ✓");
  }
  try{
    if(canvas.toBlob){
      canvas.toBlob(function(blob){
        if(!blob){photoError("Download failed — tap Generate, then try Download again.");return}
        var url=URL.createObjectURL(blob),a=document.createElement("a");
        a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove();
        setTimeout(function(){URL.revokeObjectURL(url)},4000);
        done();
      },"image/png");
    }else{
      var a=document.createElement("a");a.download=name;
      a.href=canvas.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove();
      done();
    }
  }catch(e){
    photoError("Download was blocked for this photo — upload it again, Generate, then Download.");
  }
});
/* ---------- text to photo (Pollinations free image API) ---------- */
var AI_STYLE_SUFFIX={
  realistic:", photorealistic, ultra detailed, natural lighting, sharp focus",
  anime:", anime style, vibrant colours, detailed anime illustration",
  poster:", bold poster design, eye-catching composition, vibrant graphic art",
  logo:", minimalist logo design, flat vector, centred on a clean plain background, simple and memorable"
};
var AI_ASPECT_DIMS={square:[1024,1024],portrait:[768,1024],landscape:[1024,768]};
function syncAiUI(){
  document.querySelectorAll("#aiStyles button").forEach(function(x){
    x.setAttribute("aria-pressed",x.dataset.aistyle===aiStyle?"true":"false")});
  document.querySelectorAll("#aiAspect button").forEach(function(x){
    x.setAttribute("aria-pressed",x.dataset.aspect===aiAspect?"true":"false")});
}
function pollinationsUrl(prompt,style,aspect,seed){
  var dims=AI_ASPECT_DIMS[aspect]||AI_ASPECT_DIMS.square;
  var full=prompt+(AI_STYLE_SUFFIX[style]||"");
  return "https://image.pollinations.ai/prompt/"+encodeURIComponent(full)+
    "?width="+dims[0]+"&height="+dims[1]+"&seed="+seed+"&nologo=true";
}
/* opts: {style,aspect,onProgress(pct,text),onDone(img,url),onError(msg)} — auto-retries once with a new seed */
function generateTextPhoto(prompt,opts){
  opts=opts||{};
  var style=opts.style||aiStyle,aspect=opts.aspect||aiAspect;
  var pct=6,timer=null,settled=false;
  function progress(p,text){pct=p;if(opts.onProgress)opts.onProgress(p,text)}
  function creep(){
    clearInterval(timer);
    timer=setInterval(function(){
      if(pct<92){
        pct=Math.min(92,pct+2+Math.random()*4);
        progress(pct,pct<30?"Sending your words to the AI…":pct<60?"AI is painting your photo…":pct<85?"Adding details and light…":"Almost there — finishing touches…");
      }
    },900);
  }
  function attempt(n){
    settled=false;
    var seed=Math.floor(Math.random()*1000000);
    var url=pollinationsUrl(prompt,style,aspect,seed);
    var img=new Image();
    img.crossOrigin="anonymous";
    var timeout=setTimeout(function(){fail("timeout")},120000);
    function fail(why){
      if(settled)return;settled=true;
      clearTimeout(timeout);clearInterval(timer);
      if(n<2){
        progress(10,"That attempt "+(why==="timeout"?"took too long":"didn't come through")+" — retrying with a fresh seed…");
        setTimeout(function(){creep();attempt(n+1)},1200);
      }else if(opts.onError){
        opts.onError("The AI photo service didn't respond. Check your internet and tap Retry — your prompt is saved.");
      }
    }
    img.onload=function(){
      if(settled)return;settled=true;
      clearTimeout(timeout);clearInterval(timer);
      progress(100,"Done ✓");
      if(opts.onDone)opts.onDone(img,url);
    };
    img.onerror=function(){fail("error")};
    progress(n===1?6:12,n===1?"Sending your words to the AI…":"Retrying — painting again…");
    creep();
    img.src=url;
  }
  attempt(1);
}
function applyGeneratedToStudio(img,prompt,style,aspect){
  aiStyle=style||aiStyle;aiAspect=aspect||aiAspect;
  var dims=AI_ASPECT_DIMS[aiAspect]||AI_ASPECT_DIMS.square;
  styleMeta.generated.w=dims[0];styleMeta.generated.h=dims[1];
  photoSource=img;photoSourceReady=true;photoIsSample=false;photoIsGenerated=true;
  photoStyle="generated";
  photoAdj={bright:100,contrast:100,sat:100,zoom:100,x:0,y:0};
  if($("aiPrompt").value.trim()!==prompt)$("aiPrompt").value=prompt;
  syncAiUI();
  storePhotoCopy(img);
  applyPhoto();
  photoStatus("AI photo ready ("+dims[0]+"×"+dims[1]+"). Adjust it, pick another style, or Download PNG with watermark.");
  logTool("Photo Studio","text → photo · "+aiStyle+" · "+aiAspect);
  saveState(true);
}
function aiErrorShow(msg){
  var el=$("aiError");
  if(msg){el.textContent=msg;el.hidden=false}else{el.textContent="";el.hidden=true}
}
function runStudioGeneration(prompt,style,aspect){
  if(aiGenBusy){toast("One photo at a time — this one is still painting.");return}
  aiGenBusy=true;aiLastGen={prompt:prompt,style:style,aspect:aspect};
  aiErrorShow("");$("aiRetryBtn").hidden=true;
  var btn=$("aiGenBtn"),box=$("aiProgress"),bar=$("aiProgressBar"),txt=$("aiProgressText");
  btn.disabled=true;btn.textContent="✦ Painting your photo…";
  box.hidden=false;bar.style.width="6%";
  generateTextPhoto(prompt,{style:style,aspect:aspect,
    onProgress:function(p,text){bar.style.width=p+"%";txt.textContent=text},
    onDone:function(img){
      aiGenBusy=false;btn.disabled=false;btn.textContent="✦ Generate Photo";
      applyGeneratedToStudio(img,prompt,style,aspect);
      setTimeout(function(){box.hidden=true;bar.style.width="0"},700);
      toast("✦ AI photo generated");
    },
    onError:function(msg){
      aiGenBusy=false;btn.disabled=false;btn.textContent="✦ Generate Photo";
      box.hidden=true;bar.style.width="0";
      aiErrorShow(msg);$("aiRetryBtn").hidden=false;
      photoStatus("Generation failed — tap Retry generation to try again.");
    }});
}
document.querySelectorAll("#aiStyles button").forEach(function(b){
  b.addEventListener("click",function(){aiStyle=b.dataset.aistyle;syncAiUI();saveState()});
});
document.querySelectorAll("#aiAspect button").forEach(function(b){
  b.addEventListener("click",function(){aiAspect=b.dataset.aspect;syncAiUI();saveState()});
});
document.querySelectorAll("#aiChips button").forEach(function(b){
  b.addEventListener("click",function(){
    $("aiPrompt").value=b.dataset.prompt;
    if(/logo/i.test(b.dataset.prompt)){aiStyle="logo";syncAiUI()}
    aiErrorShow("");$("aiPrompt").focus();saveState();
  });
});
$("aiGenBtn").addEventListener("click",function(){
  var prompt=$("aiPrompt").value.trim();
  if(prompt.length<3){
    aiErrorShow("Describe the photo first — a few words are enough, like “a kitten at sunset”.");
    $("aiPrompt").focus();return;
  }
  runStudioGeneration(prompt,aiStyle,aiAspect);
});
$("aiRetryBtn").addEventListener("click",function(){
  if(aiLastGen)runStudioGeneration(aiLastGen.prompt,aiLastGen.style,aiLastGen.aspect);
});
$("aiPrompt").addEventListener("keydown",function(e){
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();$("aiGenBtn").click()}
});
syncAiUI();
applyPhoto();

/* mood */
var mood="sad";
document.querySelectorAll("#moodSeg button").forEach(function(b){
  b.addEventListener("click",function(){
    document.querySelectorAll("#moodSeg button").forEach(function(x){x.setAttribute("aria-pressed","false")});
    b.setAttribute("aria-pressed","true");mood=b.dataset.mood;
  });
});
$("moodBudget").addEventListener("input",function(){$("moodBudgetVal").textContent="₹"+this.value});
$("moodBtn").addEventListener("click",function(){
  var r=moodPlan(mood,+$("moodBudget").value,$("moodCity").value);
  $("moodOut").innerHTML=r.html;logTool("Mood Explorer",mood+" · ₹"+$("moodBudget").value);
});

/* astro */
document.querySelectorAll("#astroHabits button").forEach(function(b){
  b.addEventListener("click",function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true")});
});
$("astroBtn").addEventListener("click",function(){
  var habits=[];document.querySelectorAll("#astroHabits button[aria-pressed='true']").forEach(function(b){habits.push(b.textContent.trim())});
  $("astroOut").innerHTML=astroCard($("astroDate").value,$("astroTime").value,$("astroPlace").value,$("astroGoal").value,habits);
  logTool("Astrology Planner","day card (entertainment)");
});

/* ---------- SOS / Safe Walk ---------- */
function sosScore(){
  var s=0;document.querySelectorAll("#sosCheck button[aria-pressed='true']").forEach(function(b){s+=+b.dataset.pts});
  $("sosScore").textContent=s;return s;
}
document.querySelectorAll("#sosCheck button").forEach(function(b){
  b.addEventListener("click",function(){
    b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true");sosScore();
  });
});
sosScore();
var walkTimer=null,walkPct=0,walkStopped=false,stopCountdown=null,stoppedSimulated=false;
function setRoute(pct){
  var path=$("routeDone"),len=520;
  path.style.strokeDashoffset=len-(len*pct/100);
  try{
    var pt=path.getPointAtLength(path.getTotalLength()*pct/100);
    $("routeDot").setAttribute("cx",pt.x);$("routeDot").setAttribute("cy",pt.y);
  }catch(e){}
  var left=Math.max(0,(1.8*(1-pct/100))).toFixed(1);
  $("walkMeta").textContent="Distance left: "+left+" km (simulated)";
  $("walkEta").textContent="ETA: "+Math.max(0,Math.round(24*(1-pct/100)))+" min";
}
function sosStatus(html){$("sosStatus").innerHTML="<h4>Safe walk status</h4>"+html}
function startWalk(){
  if(walkTimer){toast("Safe walk already running.");return}
  walkPct=0;walkStopped=false;stoppedSimulated=false;
  var contact=$("sosName").value.trim()||"Trusted contact";
  sosStatus("<p><b>Live (simulated):</b> "+esc(contact)+" can see your location. Route safety score <b>"+sosScore()+"/100</b>.</p><p>Keep walking — if you stop for long, Orbit will check on you.</p>");
  logTool("Safe Walk","started · score "+sosScore());
  walkTimer=setInterval(function(){
    if(walkStopped)return;
    walkPct+=2.5;setRoute(Math.min(100,walkPct));
    if(walkPct>=55&&walkPct<58&&!stopCountdown&&!stoppedSimulated)simulateStopped();
    if(walkPct>=100){
      clearInterval(walkTimer);walkTimer=null;$("walkBtn").textContent="Start safe walk";
      sosStatus("<p><b>Reached home safely.</b> "+esc(contact)+" notified (simulated). Walk complete ✓</p>");
      logTool("Safe Walk","reached home");
    }
  },420);
  $("walkBtn").textContent="Stop safe walk";
}
function stopWalk(){
  if(walkTimer)clearInterval(walkTimer);walkTimer=null;
  if(stopCountdown)clearInterval(stopCountdown);stopCountdown=null;
  walkStopped=false;$("imOkBtn").hidden=true;$("walkBtn").textContent="Start safe walk";
  sosStatus("<p>Safe walk stopped by you. Location sharing off (simulated).</p>");
}
function simulateStopped(){
  walkStopped=true;stoppedSimulated=true;var secs=10;
  $("imOkBtn").hidden=false;
  sosStatus("<p><b>You seem stopped.</b> Are you OK? Auto-message to "+esc($("sosName").value.trim()||"trusted contact")+" in <b id='stopSecs'>"+secs+"</b>s if no reply (simulation).</p>");
  stopCountdown=setInterval(function(){
    secs--;var el=$("stopSecs");if(el)el.textContent=secs;
    if(secs<=0){
      clearInterval(stopCountdown);stopCountdown=null;$("imOkBtn").hidden=true;
      sosStatus("<p><b>Auto-message sent (simulated)</b> to "+esc($("sosName").value.trim()||"trusted contact")+" "+esc($("sosPhone").value)+": “No movement + no reply. Last simulated location shared.”</p><p>Real version: Geolocation API + SMS/WhatsApp link.</p>");
      logTool("Safe Walk","auto-message (stopped)");
      walkStopped=false;
    }
  },1000);
}
$("imOkBtn").addEventListener("click",function(){
  if(stopCountdown)clearInterval(stopCountdown);stopCountdown=null;
  walkStopped=false;this.hidden=true;
  sosStatus("<p>✓ <b>Good, you’re OK.</b> Auto-message cancelled. Continuing safe walk…</p>");
  logTool("Safe Walk","I’m OK — message cancelled");
});
$("walkBtn").addEventListener("click",function(){walkTimer?stopWalk():startWalk()});
setRoute(0);

/* fake call */
var callTimerInt=null,callSecs=0;
function openFakeCall(){
  var name=$("sosName").value.trim()||"Mummy";
  $("callName").textContent=name;$("callAvatar").textContent=name.charAt(0).toUpperCase();
  $("callState").textContent="Incoming call… (fake call — your exit excuse)";
  $("callTimer").textContent="00:00";callSecs=0;
  $("callModal").classList.add("open");
  logTool("Safe Walk","fake call triggered");
}
function closeFakeCall(){
  $("callModal").classList.remove("open");
  if(callTimerInt)clearInterval(callTimerInt);callTimerInt=null;
}
$("fakeCallBtn").addEventListener("click",openFakeCall);
$("callDecline").addEventListener("click",closeFakeCall);
$("callAccept").addEventListener("click",function(){
  $("callState").textContent="“Yes, I\u2019ll reach home in 5 minutes\u2026” (act natural)";
  if(callTimerInt)return;
  callTimerInt=setInterval(function(){
    callSecs++;
    $("callTimer").textContent=("0"+Math.floor(callSecs/60)).slice(-2)+":"+("0"+(callSecs%60)).slice(-2);
  },1000);
});

/* SOS hold */
var sosHold=null,sosStart=0;
function sosPress(e){
  e.preventDefault();sosStart=Date.now();
  sosHold=setInterval(function(){
    var p=Math.min(100,(Date.now()-sosStart)/20);
    $("sosBar").style.width=p+"%";
    if(p>=100){
      clearInterval(sosHold);sosHold=null;$("sosBar").style.width="0";
      sosStatus("<p><b>Silent SOS message sent (simulated)</b> to "+esc($("sosName").value.trim()||"trusted contact")+" "+esc($("sosPhone").value)+" with your simulated live location. Stay where people are. Real version sends SMS/WhatsApp with a maps link.</p>");
      logTool("Silent SOS","message sent (simulated)");toast("SOS message sent (simulation)");
    }
  },30);
}
function sosRelease(){
  if(sosHold){clearInterval(sosHold);sosHold=null;$("sosBar").style.width="0"}
}
$("sosBtn").addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&!e.repeat)sosPress(e)});
$("sosBtn").addEventListener("keyup",function(e){if(e.key==="Enter"||e.key===" ")sosRelease()});
$("sosBtn").addEventListener("pointerdown",sosPress);
$("sosBtn").addEventListener("pointerup",sosRelease);
$("sosBtn").addEventListener("pointerleave",sosRelease);
$("sosBtn").addEventListener("pointercancel",sosRelease);

/* ---------- chat agent ---------- */
var chatLog=$("chatLog");
function addMsg(who,html,opts){
  $("emptyState").hidden=true;
  var d=document.createElement("div");
  if(who==="user"){
    d.className="msg user";
    d.innerHTML="<div class='bubble'>"+html+"</div>";
  }else{
    opts=opts||{};
    var sayEn=opts.say||stripText(html);
    d.className="msg agent";d.dataset.lang=currentLang;
    d.dataset.en=encodeURIComponent(html);
    d.dataset.hi=encodeURIComponent(translateHTML(html,"hi"));
    d.dataset.gu=encodeURIComponent(translateHTML(html,"gu"));
    d.dataset.sayEn=encodeURIComponent(sayEn);
    d.dataset.sayHi=encodeURIComponent(translateText(sayEn,"hi"));
    d.dataset.sayGu=encodeURIComponent(translateText(sayEn,"gu"));
    if(opts.toolId)d.dataset.toolId=opts.toolId;
    var display=currentLang==="en"?html:decodeURIComponent(d.dataset[currentLang]);
    var L=LANGS[currentLang];
    d.innerHTML="<div class='avatar' aria-hidden='true'><svg class='ic' aria-hidden='true'><use href='#i-orbit'></use></svg></div>"+
      "<div class='msg-body'><div class='msg-content'>"+display+"</div>"+
      "<div class='msg-actions'>"+
      "<button type='button' data-act='translate' aria-label='Translate this reply'>"+icon("globe")+"<span>"+L.translate+" · "+currentLang.toUpperCase()+"</span></button>"+
      "<button type='button' data-act='copy' aria-label='Copy this reply'>"+icon("copy")+"<span>"+L.copy+"</span></button>"+
      "<button type='button' data-act='speak' aria-label='Speak this reply'>"+icon("volume")+"<span>"+L.speak+"</span></button>"+
      (opts.toolId?"<button type='button' data-act='open' aria-label='Open this tool'>"+icon("grid")+"<span>"+L.open+"</span></button>":"")+
      "</div></div>";
  }
  chatLog.appendChild(d);scrollChat();
  return d;
}
function scrollChat(){var sc=$("chatScroll");requestAnimationFrame(function(){sc.scrollTop=sc.scrollHeight})}
function streamIn(el){
  var content=el.querySelector(".msg-content");if(!content)return;
  var kids=Array.prototype.slice.call(content.children);
  if(!kids.length)return;
  kids.forEach(function(k){k.classList.add("reveal")});
  var i=0;
  (function next(){
    if(i>=kids.length)return;
    kids[i].classList.add("in");scrollChat();i++;
    setTimeout(next,130);
  })();
}
function updateMsgLang(msg,lang){
  if(!msg.dataset.en||!LANGS[lang])return;
  var content=msg.querySelector(".msg-content");
  if(content){try{content.innerHTML=decodeURIComponent(msg.dataset[lang]||msg.dataset.en)}catch(e){content.innerHTML=decodeURIComponent(msg.dataset.en)}
    /* swapped-in HTML may carry stream-in .reveal without .in (e.g. khata refresh
       re-encodes mid-animation) — never leave a reply stuck invisible */
    content.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in")})}
  msg.dataset.lang=lang;
  msg.querySelectorAll("[data-act]").forEach(function(b){
    var lbl=b.querySelector("span");if(!lbl)return;
    if(b.dataset.act==="translate")lbl.textContent=LANGS[lang].translate+" · "+lang.toUpperCase();
    else if(b.dataset.act==="copy")lbl.textContent=LANGS[lang].copy;
    else if(b.dataset.act==="speak")lbl.textContent=b.classList.contains("speaking")?LANGS[lang].stop:LANGS[lang].speak;
    else if(b.dataset.act==="open")lbl.textContent=LANGS[lang].open;
  });
}
function setLanguage(lang,announce){
  if(!LANGS[lang])lang="en";
  currentLang=lang;document.documentElement.lang=lang;
  var sel=$("langSelect");if(sel)sel.value=lang;
  document.querySelectorAll("#sideLang button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.lang===lang)});
  var dl=$("docLang");if(dl)dl.value=lang;
  document.querySelectorAll(".msg.agent[data-en]").forEach(function(m){updateMsgLang(m,lang)});
  if(announce)toast(lang==="en"?"Replies in English now.":lang==="hi"?"अब जवाब हिन्दी में मिलेंगे।":"હવે જવાબ ગુજરાતીમાં મળશે.");
  saveState();
}
chatLog.addEventListener("click",function(e){
  var openPhoto=e.target.closest?e.target.closest("[data-open-photo]"):null;
  if(openPhoto){openTool("photo",true);return}
  var retryGen=e.target.closest?e.target.closest("[data-retry-gen]"):null;
  if(retryGen){
    var rp=retryGen.dataset.retryGen,rs=retryGen.dataset.genStyle||"realistic",ra=retryGen.dataset.genAspect||"square";
    sendChat("Generate "+(rs!=="realistic"?rs+" ":"")+"photo of "+rp+(ra!=="square"?" in "+ra:""));
    return;
  }
  var chip=e.target.closest?e.target.closest("[data-send]"):null;
  if(chip){sendChat(chip.dataset.send);return}
  var btn=e.target.closest?e.target.closest("[data-act]"):null;
  if(!btn)return;
  var msg=btn.closest(".msg.agent");if(!msg)return;
  var act=btn.dataset.act,lang=msg.dataset.lang||currentLang;
  if(act==="translate"){
    if(speakingBtn&&speakingBtn.closest(".msg")===msg)stopSpeaking();
    var order=["en","hi","gu"],next=order[(order.indexOf(lang)+1)%3];
    updateMsgLang(msg,next);syncCurrentSession();saveState(true);
  }else if(act==="copy"){
    var clone=msg.querySelector(".msg-content").cloneNode(true);
    var pill=clone.querySelector(".tool-pill");if(pill)pill.remove();
    var pre=clone.querySelector("pre");
    copyText(pre?pre.textContent:clone.textContent.replace(/\s+/g," ").trim(),LANGS[lang].copied);
  }else if(act==="speak"){
    if(speakingBtn===btn)stopSpeaking();
    else{
      var key="say"+lang.charAt(0).toUpperCase()+lang.slice(1),say="";
      try{say=decodeURIComponent(msg.dataset[key]||"")}catch(err){}
      speak(say||stripText(msg.querySelector(".msg-content").innerHTML),lang,true,btn);
    }
  }else if(act==="open"&&msg.dataset.toolId){
    openTool(msg.dataset.toolId,true);
  }
});
function refreshMsgTranslations(innerEl){
  var msgEl=innerEl.closest?innerEl.closest(".msg.agent"):null;
  if(!msgEl||!msgEl.dataset.en)return;
  var content=msgEl.querySelector(".msg-content");if(!content)return;
  msgEl.dataset.en=encodeURIComponent(content.innerHTML);
  msgEl.dataset.hi=encodeURIComponent(translateHTML(content.innerHTML,"hi"));
  msgEl.dataset.gu=encodeURIComponent(translateHTML(content.innerHTML,"gu"));
  updateMsgLang(msgEl,msgEl.dataset.lang||currentLang);
  syncCurrentSession();
}
function fallbackChips(){
  return "<div class='reply-chips'>"+CHIPS.slice(0,4).map(function(c){
    return "<button type='button' data-send='"+esc(c.q)+"'>"+esc(c.t)+"</button>";
  }).join("")+"</div>";
}
function resultCard(title,inner){
  return "<div class='result-card'><h4>"+esc(title)+"</h4>"+inner+"<div class='card-brand'>Orbit AI by Tirth Darji</div></div>";
}
var CHIPS=[
 {t:"Generate a photo from text",s:"Describe it — AI paints it for you",q:"Generate photo of a cute kitten wearing sunglasses at sunset",icon:"sparkles"},
 {t:"Spent ₹200 on food",s:"Add it to my khata",q:"Spent 200 on food",icon:"wallet"},
 {t:"I’m sad, budget ₹200",s:"Plan my evening in Gandhinagar",q:"I am sad, budget 200",icon:"compass"},
 {t:"Write an NOC letter",s:"Formal letter, ready to copy",q:"Write NOC letter",icon:"pen"},
 {t:"Start safe walk",s:"Share my walk with a trusted person",q:"Start safe walk",icon:"lifebuoy"},
 {t:"Check a suspicious SMS",s:"Scam Shield verdict before I tap",q:"Check this SMS: pay challan immediately http://ln.run/x share OTP",icon:"shield"}
];
CHIPS.forEach(function(c){
  var b=document.createElement("button");b.type="button";b.className="suggest";
  b.innerHTML=icon(c.icon)+'<span><b>'+esc(c.t)+'</b><small>'+esc(c.s)+'</small></span>';
  b.addEventListener("click",function(){sendChat(c.q)});
  $("chips").appendChild(b);
});

function route(text){
  var low=text.toLowerCase();
  var clean=low.replace(/[?.!]+$/,"").trim();
  var amtMatch=text.match(/(?:budget|₹|rs\.?)\s*(\d{2,5})|(\d{2,5})\s*(?:rupees|rs)/i);
  /* language switch: "reply in Hindi", "translate to Gujarati", "hindi mein bolo" */
  var langCmd=clean.match(/(?:reply|speak|talk|answer|translate)(?:\s+\w+){0,3}?\s+(?:in|to)\s+(english|hindi|gujarati)\b/)||
              clean.match(/\b(hindi|gujarati|english)\s+(?:mein|me|ma)\s+(?:bolo|baat|reply|likho)\b/);
  if(langCmd){
    var code={english:"en",hindi:"hi",gujarati:"gu"}[langCmd[1]];
    return{tool:"Agent",detail:"language "+code.toUpperCase(),
      say:"Reply language set to English. Ask me anything.",
      html:"<p>Reply language set to English. Ask me anything.</p>",
      act:function(){setLanguage(code,true)}};
  }
  if(/^(help|tools|menu|options|all tools)\b/.test(clean)||/what can you do/.test(clean)){
    return{tool:"Agent",detail:"11 tools",
      say:"Here are my 11 tools. Tap one to open it.",
      html:"<p>Here are my 11 tools — tap one to open it:</p><div class='reply-chips'>"+
        TOOLS.map(function(t){return "<button type='button' data-send='open "+t.id+"'>"+esc(t.name)+"</button>"}).join("")+"</div>"};
  }
  if(/^(thank|thanks|shukriya|dhanyavaad|aabhar)/.test(clean)){
    return{tool:"Agent",detail:"thanks",
      say:"You're welcome! Anything else — a letter, a photo, your khata?",
      html:"<p>You're welcome! Anything else — a letter, a photo, your khata?</p>"+fallbackChips()};
  }
  if(/who are you|your name|what are you/.test(clean)){
    return{tool:"Agent",detail:"about Orbit",
      say:"I'm Orbit — many tools, one orbit. I write letters, make photos, keep your khata, check scams, plan evenings and walk you home safely. What shall we do?",
      html:"<p>I'm Orbit — many tools, one orbit. I write letters, make photos, keep your khata, check scams, plan evenings and walk you home safely. What shall we do?</p>"+fallbackChips()};
  }
  if(/\b(weather|mausam|havaman)\b/.test(clean)){
    return{tool:"Agent",detail:"weather (demo limit)",
      say:"I can't check live weather in this demo yet. But I can plan your evening around the mood.",
      html:"<p>I can't check live weather in this demo yet. But I can plan your evening around the mood — try “I am sad, budget 200”.</p>"+fallbackChips()};
  }
  if(/\b(what.*(time|date|day)|current time|today'?s date)\b/.test(clean)){
    var now=new Date();
    var dateStr=now.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    var timeStr=now.toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"});
    return{tool:"Agent",detail:"date & time",
      say:"Today is "+dateStr+". The time is "+timeStr+".",
      html:"<p>Today is <b>"+esc(dateStr)+"</b>. The time is <b>"+esc(timeStr)+"</b>.</p>"};
  }
  var calc=clean.match(/^(?:what is|calculate|calc)?\s*(-?\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(-?\d+(?:\.\d+)?)$/);
  if(calc){
    var a=parseFloat(calc[1]),b=parseFloat(calc[3]),op=calc[2],ans=null;
    if(op==="+")ans=a+b;else if(op==="-")ans=a-b;
    else if(op==="*"||op==="x"||op==="×")ans=a*b;
    else if(op==="/"||op==="÷")ans=b===0?null:a/b;
    if(ans===null)return{tool:"Agent",detail:"calculator",say:"Division by zero is not possible.",html:"<p>Division by zero is not possible.</p>"};
    ans=Math.round(ans*10000)/10000;
    return{tool:"Agent",detail:"calculator",say:"The answer is "+ans+".",
      html:"<p>"+esc(calc[1])+" "+esc(op)+" "+esc(calc[3])+" = <b>"+ans+"</b></p><p>The answer is "+ans+".</p>"};
  }
  if(/\bjoke\b/.test(clean)){
    return{tool:"Agent",detail:"joke",
      say:"Why did the scarecrow win an award? Because he was outstanding in his field!",
      html:"<p>Why did the scarecrow win an award? Because he was outstanding in his field!</p>"};
  }
  /* explicit open-tool: "open khata", "show photo studio", bare tool names */
  var bareTools={"khata":"khata","photo studio":"photo","scam shield":"scam","study agent":"study","document agent":"document","letter agent":"letter","health reminder":"health","mood explorer":"mood","astrology":"astro","story keeper":"story"};
  var openMatch=clean.match(/^(?:open|show|go to|launch|start)\s+(.+)$/);
  var openId=bareTools[clean]||null;
  if(openMatch&&!openId&&!/safe walk|fake call/.test(clean)){
    var rest=openMatch[1];
    var aliases=[["document",/circular|document|notice|form/],["letter",/letter|noc|application/],["photo",/photo|passport|poster|picture/],
      ["story",/story|kahani/],["khata",/khata|expense|ledger|udhaar/],["health",/health|medicine|reminder|tablet/],
      ["study",/study|quiz|notes/],["scam",/scam|sms/],["sos",/sos|safe walk/],["mood",/mood|evening|city/],["astro",/astro|kundli|lucky|planner/]];
    for(var ai=0;ai<aliases.length;ai++){if(aliases[ai][1].test(rest)){openId=aliases[ai][0];break}}
  }
  if(openId){
    var ot=toolById(openId);
    return{tool:ot?ot.name:"Agent",detail:"opened",
      say:"Opening "+(ot?ot.name:openId)+" for you.",
      html:"<p>Opening <b>"+esc(ot?ot.name:openId)+"</b> for you.</p>",
      act:function(){openTool(openId,true)}};
  }
  /* SOS / fake call */
  if(/fake call/.test(low)){
    return{tool:"Safe Walk",detail:"fake call",say:"Calling you now — act natural, this is your exit.",
      html:"<p>Fake call incoming from <b>"+esc($("sosName").value.trim()||"Mummy")+"</b>. Pick up and walk towards people.</p>",
      act:function(){openTool("sos",false);openFakeCall()}};
  }
  if(/safe walk|sos|walk home|live location/.test(low)){
    return{tool:"Safe Walk",detail:"started from chat",say:"Safe walk started. Your trusted contact can see your simulated location. I will check on you if you stop.",
      html:"<p>Safe Walk <b>started (simulation)</b> — route safety score <b>"+sosScore()+"/100</b>, sharing with <b>"+esc($("sosName").value.trim()||"trusted contact")+"</b>.</p>"+
        resultCard("Safe Walk","<p>Watch the route progress in the workspace below. Hold the red SOS button there for a silent message, or say “fake call”.</p>"),
      act:function(){openTool("sos",false);startWalk()}};
  }
  /* text to photo: "generate photo of...", "create image...", "draw a..." */
  var genMatch=text.match(/^\s*(?:please\s+)?(?:generate|create|make|draw|paint|design)\s+(?:a\s+|an\s+|the\s+)?(?:(realistic|anime|poster|logo)\s+)?(photo|image|picture|pic|artwork|drawing|painting|poster|logo)\s*(?:of|for|showing|with|:|-)?\s*(.*)$/i)||
               text.match(/^\s*(?:photo|image|picture)\s+of\s+(.+)$/i)||
               (function(){var d=text.match(/^\s*(?:draw|paint)\s+(?:a\s+|an\s+|the\s+)?(.+)$/i);return d?[d[0],"","photo",d[1]]:null})();
  if(genMatch){
    var genPrompt=(genMatch[3]!==undefined?genMatch[3]:genMatch[1]||"").trim().replace(/[.!]+$/,"").trim();
    var noun=(genMatch[2]||"photo").toLowerCase();
    var styleWord=(genMatch[1]||"").toLowerCase();
    if(["realistic","anime","poster","logo"].indexOf(styleWord)<0)styleWord="";
    var genStyle=styleWord||
      (/\banime\b/i.test(text)?"anime":noun==="logo"||/\blogo\b/i.test(text)?"logo":noun==="poster"||/\bposter\b/i.test(text)?"poster":"realistic");
    var genAspect=/\b(portrait|vertical)\b/i.test(text)?"portrait":/\b(landscape|horizontal|wide)\b/i.test(text)?"landscape":"square";
    genPrompt=genPrompt.replace(/\s+in\s+(portrait|landscape|square)$/i,"").trim();
    if(genPrompt.length<3){
      return{tool:"Photo Studio",detail:"text → photo",
        say:"Tell me what to paint — for example, generate photo of a kitten at sunset. Photo Studio is open with the description box ready.",
        html:"<p>Tell me what to paint — try <b>“generate photo of a kitten at sunset”</b>, or type your description in Photo Studio.</p>",
        act:function(){openTool("photo",true);setTimeout(function(){$("aiPrompt").focus()},80)}};
    }
    var genId="gen"+Date.now()+"-"+Math.floor(Math.random()*99999);
    return{tool:"Photo Studio",detail:"text → photo · "+genStyle,
      say:"Generating your photo of "+genPrompt+". It will appear here in a few seconds.",
      html:"<p>Generating your photo… <b>“"+esc(genPrompt)+"”</b></p>"+
        resultCard("Text to Photo","<div id='"+genId+"'><div class='gen-progress'><div class='track'><i id='"+genId+"Bar' style='width:6%'></i></div><p id='"+genId+"Text' aria-live='polite'>Sending your words to the AI…</p></div></div>"),
      act:function(){
        openTool("photo",false);
        $("aiPrompt").value=genPrompt;aiStyle=genStyle;aiAspect=genAspect;syncAiUI();
        generateTextPhoto(genPrompt,{style:genStyle,aspect:genAspect,
          onProgress:function(p,text){
            var bar=$(genId+"Bar"),tx=$(genId+"Text");
            if(bar)bar.style.width=p+"%";
            if(tx)tx.textContent=text;
          },
          onDone:function(img,url){
            applyGeneratedToStudio(img,genPrompt,genStyle,genAspect);
            var box=$(genId);if(!box)return;
            box.innerHTML="<img class='gen-result' src='"+esc(url)+"' alt='AI generated photo: "+esc(genPrompt)+"'>"+
              "<p><b>“"+esc(genPrompt)+"”</b> · "+esc(genStyle)+" · "+esc(genAspect)+"</p>"+
              "<p>AI photo ready — it's also loaded in Photo Studio for editing and watermarked download.</p>"+
              "<div class='reply-chips'><button type='button' data-open-photo='1'>Edit / download in Photo Studio</button>"+
              "<button type='button' data-retry-gen='"+esc(genPrompt)+"' data-gen-style='"+esc(genStyle)+"' data-gen-aspect='"+esc(genAspect)+"'>Another version</button></div>";
            refreshMsgTranslations(box);scrollChat();saveState(true);
          },
          onError:function(msg){
            var box=$(genId);if(!box)return;
            box.innerHTML="<p class='gen-error'>"+esc(msg)+"</p>"+
              "<div class='reply-chips'><button type='button' data-retry-gen='"+esc(genPrompt)+"' data-gen-style='"+esc(genStyle)+"' data-gen-aspect='"+esc(genAspect)+"'>↻ Retry generation</button></div>";
            refreshMsgTranslations(box);scrollChat();saveState(true);
          }});
      }};
  }
  /* mood */
  var moodMatch=low.match(/\b(sad|happy|bored|stressed|celebrate|celebration)\b/);
  if(moodMatch||/evening plan|mood/.test(low)){
    var m=moodMatch?(moodMatch[1]==="celebration"?"celebrate":moodMatch[1]):"sad";
    var anyNum=text.match(/\b(\d{2,5})\b/);
    var budget=amtMatch?+(amtMatch[1]||amtMatch[2]):(anyNum?+anyNum[1]:300);
    if(budget<50)budget=50;if(budget>10000)budget=10000;
    var city=/ahmedabad|amdavad/.test(low)?"ahmedabad":"gandhinagar";
    var plan=moodPlan(m,budget,city);
    return{tool:"Mood Explorer",detail:m+" · ₹"+budget,say:"Here is your "+m+" evening plan within "+budget+" rupees. "+plan.spot,
      html:"<p>Got it — <b>"+esc(m)+"</b>, budget <b>₹"+budget+"</b>. Here’s your evening:</p>"+resultCard("Evening plan",plan.html),
      act:function(){openTool("mood",false);$("moodOut").innerHTML=plan.html}};
  }
  /* scam */
  if(/scam|check this sms|check sms|suspicious/.test(low)||(/(https?:\/\/|\botp\b|challan|kyc)/.test(low)&&text.length>12)){
    var msg=text.replace(/^(check this sms|check sms|scam check|scam)\s*:?\s*/i,"").trim();
    if(msg.length<8){
      return{tool:"Scam Shield",detail:"waiting for message",
        say:"Paste the suspicious message and I will check it.",
        html:"<p>Paste the full suspicious message here in chat, or open Scam Shield and paste it there — I'll check it before you tap anything.</p>",
        act:function(){openTool("scam",true);setTimeout(function(){$("scamText").focus()},60)}};
    }
    var r=scamCheck(msg);
    return{tool:"Scam Shield",detail:"risk "+r.score+"/100",say:"Scam check done. "+r.verdict+". Risk score "+r.score+" out of 100. Do not tap the link or share OTP.",
      html:"<p>Checking that message…</p>"+resultCard("Scam Shield",r.html),
      act:function(){openTool("scam",false);$("scamText").value=msg;$("scamOut").innerHTML=r.html}};
  }
  /* photo */
  if(/photo|passport|poster|restore|picture|image|selfie/.test(low)){
    var style=/passport/.test(low)?"passport":/poster|shop|banner/.test(low)?"poster":/restore|old/.test(low)?"restore":/professional|linkedin|profile/.test(low)?"professional":/product/.test(low)?"product":"passport";
    return{tool:"Photo Studio",detail:style+" preview",say:"Your "+style+" photo preview is ready. Photo Studio is open — upload or take your photo, adjust it, and download the PNG.",
      html:"<p>Generating your <b>"+esc(style)+"</b> preview…</p>"+
        resultCard(styleMeta[style].tag,"<img src='"+styleMeta[style].img+"' alt='"+esc(style)+" generated preview'><p>"+esc(styleMeta[style].cap)+"</p><p>Photo Studio is open: upload or take your photo, adjust brightness and crop, compare before/after, then download the PNG.</p>"),
      act:function(){
        setPhotoStyle(style);
        openTool("photo",true);
        photoStatus(styleMeta[style].tag+" selected. Upload or take your photo, then tap Generate.");
      }};
  }
  /* khata */
  if(/spent|expense|khata|udhaar|paid|kharcha/.test(low)){
    var p=parseExpense(text);
    if(p){
      return{tool:"Khata",detail:"₹"+p.amt+" "+p.cat,say:"Added "+p.amt+" rupees for "+p.cat+" to your khata.",
        html:"<p>Added to khata: <b>₹"+p.amt+"</b> · "+esc(p.cat)+(p.note&&p.note!==p.cat?" — "+esc(p.note):"")+"</p><p class='chat-khata-total'></p>",
        act:function(){var total=addKhata(p.amt,p.cat,p.note);
          var els=document.querySelectorAll(".chat-khata-total");var el=els[els.length-1];
          if(el){el.innerHTML="Ledger total now: <b>₹"+total.toLocaleString("en-IN")+"</b>";
            var msgEl=el.closest(".msg.agent");
            if(msgEl&&msgEl.dataset.en){var content=msgEl.querySelector(".msg-content");
              msgEl.dataset.en=encodeURIComponent(content.innerHTML);
              msgEl.dataset.hi=encodeURIComponent(translateHTML(content.innerHTML,"hi"));
              msgEl.dataset.gu=encodeURIComponent(translateHTML(content.innerHTML,"gu"));
              updateMsgLang(msgEl,msgEl.dataset.lang||currentLang);}}
          openTool("khata",false)}};
    }
  }
  /* health */
  if(/medicine|tablet|remind|dose|dawai/.test(low)){
    var timeMatch=text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    var hour=timeMatch?+timeMatch[1]:8,mins=timeMatch&&timeMatch[2]?timeMatch[2]:"00";
    if(timeMatch&&/pm/i.test(timeMatch[3]||"")&&hour<12)hour+=12;
    if(timeMatch&&/am/i.test(timeMatch[3]||"")&&hour===12)hour=0;
    if(hour>23)hour=8;if(+mins>59)mins="00";
    var time=("0"+hour).slice(-2)+":"+mins;
    var medName=((text.match(/remind\s+(?:me\s+)?(?:to take\s+)?(.+?)(?:\s+at\s+|\s+\d|$)/i)||[])[1]||
                 (text.match(/^(.+?)\s+at\s+\d/i)||[])[1]||"Medicine").trim()
                 .replace(/\b(at|daily|every day|please)\b/gi,"").replace(/\s+/g," ").trim();
    if(!medName||medName.length>32||/^(me|to take)$/i.test(medName))medName="Medicine";
    return{tool:"Health Reminder",detail:medName+" "+time,say:"Reminder set for "+medName+" at "+time+". I will remind gently.",
      html:"<p>Reminder set: <b>"+esc(medName)+"</b> at <b>"+esc(time)+"</b>, daily.</p><p>Orbit reminds — for dose or diagnosis, always ask your doctor.</p>",
      act:function(){meds.push({name:medName,time:time,freq:"Daily"});renderMeds();openTool("health",false)}};
  }
  /* letter */
  if(/letter|noc|application|leave|complaint|arji|application likh/.test(low)){
    var type=/noc/.test(low)?"noc":/leave/.test(low)?"leave":/complaint/.test(low)?"complaint":"internship";
    var rough=text.replace(/^(write|make|create|draft)\s+(an?\s+)?(noc|leave|complaint|internship)?\s*(letter|application)?\s*/i,"").trim();
    if(rough.length<12)rough="";
    var letter=makeLetter(type,$("letterName").value.trim(),rough);
    return{tool:"Letter Agent",detail:type,say:"Your "+type+" letter is written and ready to copy in the workspace below.",
      html:"<p>Your <b>"+esc(type)+"</b> letter is ready:</p>"+resultCard("Letter","<pre style='white-space:pre-wrap;font-family:inherit;margin:0'>"+esc(letter.split("\n").slice(0,9).join("\n"))+"\n…</pre><p>Full letter + Copy button in the workspace below.</p>"),
      act:function(){openTool("letter",false);$("letterType").value=type;$("letterOut").innerHTML="<h4>Your letter</h4><pre id='letterText'>"+esc(letter)+"</pre>"}};
  }
  /* document */
  if(/circular|document|notice|deadline|explain this|form/.test(low)){
    var docText=text.replace(/^explain this circular\s*:?\s*/i,"").trim();
    var usedSample=false;
    if(docText.length<30){docText=$("docText").value;usedSample=true}
    var dr=docExplain(docText,currentLang);
    return{tool:"Document Agent",detail:"deadline "+(dr.dates[0]||"—"),say:"Document explained. "+(dr.dates.length?"Deadline is "+dr.dates[0]+".":"No clear deadline found."),
      html:"<p>Here’s that document in simple words:</p>"+(usedSample?"<p>(Using the sample circular in the workspace — paste your own document there, or here in chat, and I'll explain that instead.)</p>":"")+resultCard("Document",dr.html),
      act:function(){openTool("document",false);$("docText").value=docText;$("docOut").innerHTML=dr.html}};
  }
  /* story */
  if(/story|dada|dadi|grand|kahani/.test(low)){
    return{tool:"Story Keeper",detail:"story card",say:"Story saved as a keepsake card with an illustration. Add the full story in the workspace below.",
      html:"<p>Saved to the family timeline. Here’s the keepsake card:</p>"+
        resultCard("Family Story","<img src='assets/img-3910ef4e75.svg' alt='Grandfather telling a story under a banyan tree'><p><b>"+esc($("storyTitle").value)+"</b> — told by "+esc($("storyWho").value)+"</p>"),
      act:function(){openTool("story",false);renderStory()}};
  }
  /* study */
  if(/study|quiz|notes|summary|summarise|summarize|exam|photosynthesis/.test(low)){
    var usedSampleNotes=text.length<=90;
    var notes=usedSampleNotes?$("studyText").value:text;
    var pack=studyPack(notes);
    return{tool:"Study Agent",detail:"summary + quiz",say:"Your summary and self-quiz are ready. Revise tonight and again in the morning.",
      html:"<p>Revision pack ready:</p>"+(usedSampleNotes?"<p>(Using the sample notes in the workspace — paste your own notes there, or here in chat, for your quiz.)</p>":"")+resultCard("Study",pack),
      act:function(){openTool("study",false);$("studyOut").innerHTML=pack}};
  }
  /* astro */
  if(/lucky|kundli|astrology|rashi|horoscope|nakshatra/.test(low)){
    var habits=[];document.querySelectorAll("#astroHabits button[aria-pressed='true']").forEach(function(b){habits.push(b.textContent.trim())});
    var card=astroCard($("astroDate").value,$("astroTime").value,$("astroPlace").value,$("astroGoal").value,habits);
    return{tool:"Astrology Planner",detail:"day card (fun)",say:"Here is your fun day card, plus a real plan for today. Lucky colour is entertainment — the plan is the magic.",
      html:"<p>Your day card — fun first, plan second:</p>"+resultCard("Day card",card),
      act:function(){openTool("astro",false);$("astroOut").innerHTML=card}};
  }
  /* greeting / help */
  if(/^(hi|hello|hey|namaste|kem cho|kaise ho|hola|good morning|good afternoon|good evening)\b/.test(low)){
    return{tool:"Agent",detail:"greeting",say:GREETING.en,
      html:"<p>"+GREETING.en+"</p>"+fallbackChips()};
  }
  return{tool:"Agent",detail:"guided to tools",
    say:"I can do that with one of my eleven tools. Try a suggestion below, or tell me in simple words.",
    html:"<p>I didn't quite catch that — but I have <b>11 tools</b> ready. Tap one, or tell me in simple words:</p>"+fallbackChips()+
      "<div class='reply-chips'><button type='button' data-send='help'>All 11 tools</button></div>"};
}

var busy=false;
var TOOL_ID_BY_NAME={"Document Agent":"document","Letter Agent":"letter","Photo Studio":"photo","Story Keeper":"story","Khata":"khata","Health Reminder":"health","Study Agent":"study","Scam Shield":"scam","Safe Walk":"sos","Mood Explorer":"mood","Astrology Planner":"astro"};
function sendChat(text){
  text=(text||"").trim();
  if(!text){$("chatInput").focus();return}
  if(busy){toast("One second — finishing the last reply.");return}
  busy=true;
  addMsg("user","<p>"+esc(text)+"</p>");
  if(!currentSessionId)createSession(text);
  $("chatInput").value="";autosize();updateSend();
  var typing=document.createElement("div");
  typing.className="msg agent typing-row";
  typing.innerHTML="<div class='avatar' aria-hidden='true'><svg class='ic' aria-hidden='true'><use href='#i-orbit'></use></svg></div><div class='typing'><i></i><i></i><i></i></div>";
  chatLog.appendChild(typing);scrollChat();
  setTimeout(function(){
    typing.remove();
    var r;
    try{r=route(text)}
    catch(e){r={tool:"Agent",detail:"recovered from error",
      say:"Something went wrong on my side — sorry about that. Try again, or tap a tool below.",
      html:"<p>Something went wrong on my side — sorry about that. Try again, or tap a tool below.</p>"+fallbackChips()}}
    try{
      var pill="<div class='tool-pill'>"+icon("wrench")+"<span>Used <b>"+esc(r.tool)+"</b>"+(r.detail?" · "+esc(r.detail):"")+"</span>"+icon("check")+"</div>";
      var el=addMsg("agent",pill+r.html,{say:r.say||stripText(r.html),toolId:TOOL_ID_BY_NAME[r.tool]||null});
      streamIn(el);
      logTool(r.tool,r.detail);
      if(r.act){try{r.act()}catch(e2){}}
      speak(translateText(r.say||stripText(r.html),currentLang),currentLang);
    }catch(e3){
      try{addMsg("agent","<p>Something went wrong on my side — sorry about that. Try again, or tap a tool below.</p>"+fallbackChips(),
        {say:"Something went wrong on my side — sorry about that. Try again, or tap a tool below."})}catch(e4){}
    }
    busy=false;syncCurrentSession();saveState(true);scrollChat();
  },650);
}
$("chatForm").addEventListener("submit",function(e){
  e.preventDefault();sendChat($("chatInput").value);
});

/* ---------- shell: sidebar, theme, history, composer ---------- */
function closeSidebar(){$("sidebar").classList.remove("open");if(!$("workspace").classList.contains("open"))$("scrim").classList.remove("on")}
$("menuBtn").addEventListener("click",function(){$("sidebar").classList.add("open");$("scrim").classList.add("on")});
$("sidebarClose").addEventListener("click",closeSidebar);
$("scrim").addEventListener("click",function(){closeSidebar();closeWorkspace();$("aboutModal").classList.remove("open")});
$("wsClose").addEventListener("click",closeWorkspace);
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeSidebar();closeWorkspace();$("aboutModal").classList.remove("open");closeFakeCall()}});
var sessions=[],currentSessionId=null;
function renderHistory(){
  var list=$("historyList");
  if(!sessions.length){list.innerHTML="<div class='history-empty'>Your chats will appear here.</div>";return}
  list.innerHTML="";
  sessions.forEach(function(sess){
    var b=document.createElement("button");b.type="button";
    b.className="history-item"+(sess.id===currentSessionId?" active":"");
    b.textContent=sess.title.length>34?sess.title.slice(0,34)+"…":sess.title;
    b.title=sess.title;
    b.addEventListener("click",function(){loadSession(sess.id);closeSidebar()});
    list.appendChild(b);
  });
}
function createSession(title){
  var sess={id:"s"+Date.now()+"-"+Math.floor(Math.random()*9999),title:title,html:""};
  sessions.unshift(sess);currentSessionId=sess.id;renderHistory();
  return sess;
}
function syncCurrentSession(){
  if(!currentSessionId||!chatLog.children.length)return;
  var sess=sessions.filter(function(x){return x.id===currentSessionId})[0];
  if(sess)sess.html=chatLog.innerHTML;
  while(sessions.length>12){
    var idx=-1;
    for(var i=sessions.length-1;i>=0;i--){if(sessions[i].id!==currentSessionId){idx=i;break}}
    if(idx<0)break;
    sessions.splice(idx,1);
  }
}
function loadSession(id){
  syncCurrentSession();
  var sess=sessions.filter(function(x){return x.id===id})[0];
  if(!sess)return;
  stopSpeaking();
  currentSessionId=id;
  chatLog.innerHTML=sess.html||"";
  chatLog.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in")});
  $("emptyState").hidden=!!sess.html;
  renderHistory();scrollChat();saveState(true);
}
$("newChatBtn").addEventListener("click",function(){
  syncCurrentSession();
  stopSpeaking();
  currentSessionId=null;
  chatLog.innerHTML="";
  $("emptyState").hidden=false;
  renderHistory();closeSidebar();$("chatInput").focus();saveState(true);
});
function setTheme(dark){
  document.documentElement.dataset.theme=dark?"dark":"light";
  $("themeBtn").setAttribute("aria-pressed",dark);
  $("themeBtn").querySelector("span").textContent=dark?"Light mode":"Dark mode";
  saveState();
}
$("themeBtn").addEventListener("click",function(){
  setTheme(document.documentElement.dataset.theme!=="dark");
});
/* initial theme set by head script + restoreState() below */
$("aboutBtn").addEventListener("click",function(){$("aboutModal").classList.add("open");closeSidebar()});
$("aboutClose").addEventListener("click",function(){$("aboutModal").classList.remove("open")});
$("aboutModal").addEventListener("click",function(e){if(e.target===this)this.classList.remove("open")});
$("modelPill").addEventListener("click",function(){$("aboutModal").classList.add("open")});
$("attachBtn").addEventListener("click",function(){openTool("photo",true);$("photoFile").click()});
$("toolsBtn").addEventListener("click",function(){
  if(window.innerWidth<=860){$("sidebar").classList.add("open");$("scrim").classList.add("on")}
  else openTool(currentTool||"photo",true);
});
function autosize(){
  var ta=$("chatInput");ta.style.height="auto";
  ta.style.height=Math.min(ta.scrollHeight,160)+"px";
}
function updateSend(){$("sendBtn").disabled=!$("chatInput").value.trim()}
$("chatInput").addEventListener("input",function(){autosize();updateSend()});
$("chatInput").addEventListener("keydown",function(e){
  if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendChat(this.value)}
});
updateSend();

/* language selectors */
$("langSelect").addEventListener("change",function(){setLanguage(this.value,true)});
document.querySelectorAll("#sideLang button").forEach(function(b){
  b.addEventListener("click",function(){setLanguage(b.dataset.lang,true);closeSidebar()});
});
/* persist every form field + toggle group */
document.addEventListener("input",function(e){
  if(e.target&&e.target.matches&&e.target.matches("input,textarea,select"))saveState();
});
document.addEventListener("change",function(e){
  if(e.target&&e.target.matches&&e.target.matches("input,textarea,select"))saveState();
});
document.addEventListener("click",function(e){
  if(e.target.closest&&e.target.closest(".seg button,.check button"))setTimeout(function(){saveState()},0);
});
window.addEventListener("beforeunload",function(){saveState(true)});
document.addEventListener("visibilitychange",function(){if(document.hidden)saveState(true)});

/* ---------- restore state on refresh (tool, chat, theme, language, khata...) ---------- */
(function restoreState(){
  var st=storedState||{};
  try{
    if(st.form)FORM_IDS.forEach(function(id){
      var el=$(id);
      if(el&&typeof st.form[id]==="string"&&id!=="docLang")el.value=st.form[id];
    });
    if($("moodBudget"))$("moodBudgetVal").textContent="₹"+$("moodBudget").value;
    if(st.pressed)["photoStyles","aiStyles","aiAspect","moodSeg","sosCheck","astroHabits"].forEach(function(id){
      var el=$(id),arr=st.pressed[id];
      if(!el||!Array.isArray(arr))return;
      Array.prototype.forEach.call(el.querySelectorAll("button"),function(b,i){
        if(typeof arr[i]==="boolean")b.setAttribute("aria-pressed",arr[i]);
      });
    });
    var pressedMood=document.querySelector("#moodSeg button[aria-pressed='true']");
    if(pressedMood&&pressedMood.dataset.mood)mood=pressedMood.dataset.mood;
    else if(st.mood)mood=st.mood;
    var pressedAiStyle=document.querySelector("#aiStyles button[aria-pressed='true']");
    if(pressedAiStyle&&pressedAiStyle.dataset.aistyle)aiStyle=pressedAiStyle.dataset.aistyle;
    else if(st.aiStyle&&AI_STYLE_SUFFIX[st.aiStyle])aiStyle=st.aiStyle;
    var pressedAiAspect=document.querySelector("#aiAspect button[aria-pressed='true']");
    if(pressedAiAspect&&pressedAiAspect.dataset.aspect)aiAspect=pressedAiAspect.dataset.aspect;
    else if(st.aiAspect&&AI_ASPECT_DIMS[st.aiAspect])aiAspect=st.aiAspect;
    syncAiUI();
    var pressedStyle=document.querySelector("#photoStyles button[aria-pressed='true']");
    if(pressedStyle&&pressedStyle.dataset.style)photoStyle=pressedStyle.dataset.style;
    else if(st.photoStyle&&styleMeta[st.photoStyle])photoStyle=st.photoStyle;
    if(st.photoAdj&&typeof st.photoAdj==="object"){
      ["bright","contrast","sat","zoom","x","y"].forEach(function(k){
        if(isFinite(st.photoAdj[k]))photoAdj[k]=st.photoAdj[k];
      });
    }
    if(typeof st.photoBg==="string"&&/^#[0-9a-f]{6}$/i.test(st.photoBg))photoBg=st.photoBg;
    if(photoStyle==="generated"){
      var gdims=AI_ASPECT_DIMS[aiAspect]||AI_ASPECT_DIMS.square;
      styleMeta.generated.w=gdims[0];styleMeta.generated.h=gdims[1];
      if(!(typeof st.photoData==="string"&&st.photoData.indexOf("data:image/")===0))photoStyle="passport";
    }
    if(typeof st.photoData==="string"&&st.photoData.indexOf("data:image/")===0&&st.photoData.length<600000){
      photoDataURL=st.photoData;photoIsSample=false;photoSourceReady=false;
      photoIsGenerated=!!st.photoIsGenerated;
      loadPhotoSource(photoDataURL,false,function(ok){
        if(ok){applyPhoto();photoStatus("Your photo was restored from your last visit.")}
        else{photoDataURL=null;photoIsSample=true;photoSourceReady=false;applyPhoto()}
      });
    }
    applyPhoto();sosScore();renderStory();
    if(Array.isArray(st.khata))khata=st.khata.filter(function(e){return e&&isFinite(e.amt)});
    renderKhata();
    if(Array.isArray(st.meds))meds=st.meds.filter(function(m){return m&&m.name&&m.time});
    renderMeds();
    /* premium restyle: first launch on the new style opens dark like the landing;
       after that the user's own Light/Dark choice is remembered as before */
    if(st.premium===2&&(st.theme==="dark"||st.theme==="light"))setTheme(st.theme==="dark");
    else setTheme(true);
    talkMode=!!st.talkMode;autoListen=!!st.autoListen;
    $("talkToggle").setAttribute("aria-pressed",talkMode);
    $("talkToggle").classList.toggle("on",talkMode);
    $("autoListenToggle").setAttribute("aria-pressed",autoListen);
    if(Array.isArray(st.sessions)){
      sessions=st.sessions.filter(function(x){return x&&x.id&&typeof x.title==="string"&&typeof x.html==="string"}).slice(0,12);
    }
    var cur=sessions.filter(function(x){return x.id===st.currentSessionId})[0];
    if(cur){
      currentSessionId=cur.id;
      if(cur.html){
        chatLog.innerHTML=cur.html;
        chatLog.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in")});
        $("emptyState").hidden=true;
      }
    }
    renderHistory();
    setLanguage(currentLang,false);
    autosize();updateSend();
    var hashTool=(location.hash.match(/^#tool=([a-z]+)$/)||[])[1];
    if(hashTool&&toolById(hashTool))openTool(hashTool,true);
    else if(location.hash==="#home")openTool(st.currentTool||"photo",false);
    else{
      openTool(st.currentTool||"photo",false);
      if(st.workspaceOpen)openTool(currentTool,true);
    }
    if(cur&&cur.html)scrollChat();
  }catch(e){
    try{openTool("photo",false)}catch(e2){}
  }
  stateReady=true;
  saveState(true);
  logTool("Agent","ready · 11 tools · "+LANGS[currentLang].label);
})();
})();
