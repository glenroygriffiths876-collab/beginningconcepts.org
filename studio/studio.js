'use strict'
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const samples={website:'website-demo',course:'course-demo',shop:'shop',arcade:'arcade'}
const games=['Coast Run','Orbit Break','Mango Trail','Cloud Hop','Reef Rush','Goal Rush','Sky Stack','Flip Pairs','Double Up','Sand Rally','Island Dash','Star Sail','Prism Falls']
const presets=[
['Tours','Blue Cove Tours','Meet Jamaica beyond the beach.','Private day trips from Montego Bay to the rivers, markets and hills of the west.','River day|Taste of Lucea|Sunset cruise','#15595b'],
['Bakery','Honey & Spice','Fresh from our ovens.','Small batches, real Jamaican ginger and a little extra love.','Cakes|Pastries|Custom orders','#8f462e'],
['Beauty','The Palm Room','Time for yourself.','A quiet space for hair and skin care in Kingston.','Treatments|Our stylists|Appointments','#713854'],
['Healthcare','Bay Family Care','Care close to home.','Meet your neighbourhood care team.','Services|Opening hours|Find us','#165892'],
['Property','West Coast Homes','Find your next address.','Homes and land across western Jamaica.','For sale|Rentals|Our agents','#193957'],
['Consulting','Bridge Advisory','Make your next move.','Practical support for growing businesses.','Strategy|Operations|Our team','#3447a2'],
['Community','One Parish','Together we grow.','Supporting local families through community projects.','Our mission|Volunteer|Get involved','#306346'],
['Education','Cedar Academy','Room to discover.','Explore our school and meet the teachers.','Admissions|Programmes|School life','#4c3679'],
['Portfolio','Studio West','Stories in pictures.','A collection of portraits from across Jamaica.','Portraits|Weddings|Enquiries','#283746'],
['Events','The Garden','Celebrate with us.','A tropical setting for your special occasion.','Venue|Packages|Availability','#875368'],
['Construction','Stone Works','Built for island life.','From first drawings to final finishes.','Our work|Services|Contact','#85481d'],
['Blank canvas','','','','','#283953']]
const options={website:['WhatsApp','Booking calendar','Card payments','Enquiry form','Domain & hosting','Additional pages'],shop:['Card payments','Bank transfer receipt','WhatsApp checkout','Stock management','Delivery tracking'],course:['Learner accounts','Progress tracking','Verified certificates with QR','Paid enrolment','Offline lessons','Private document hosting','Custom domain and handover'],arcade:['Custom branding','Music & sound effects','Leaderboard','New game design','Embed on my site']}
function fresh(kind,i=0){
 const [tag,brand,title,description,titles,color]=presets[i]
 const base={version:1,kind,brand,title,tag,description,color,layout:['split','cover','center','bold'][i%4],font:'0',button:'Explore',heading:'Discover more',footer:'Get in touch',features:[],items:titles.split('|').map((title,j)=>({title,text:i?'':['Take a bamboo raft down the river with a local guide.','Visit the market and share a traditional lunch.','End your day on the water in Negril.'][j]}))}
 if(kind==='course')Object.assign(base,{brand:'Beginning Concepts',tag:'Online course',title:'AI Fluency for Everyday Work',description:'Build practical confidence using AI responsibly.',button:'Start learning',pass:'80',tries:'3',border:'classic',signer:'Beginning Concepts',learner:'Alex Brown',cert:'Certificate of Completion',wording:'Presented to',items:[]})
 if(kind==='shop')Object.assign(base,{brand:'Salt & Grove',title:'Take the coast home.',description:'Island-inspired fragrances in small batches.',button:'Browse collection',tag:'Jamaica · Fragrance',heading:'The collection',delivery:'Pickup or islandwide delivery',payment:'Bank transfer',items:['Golden Hour','Sea Mist','Wild Ginger'].map((title,i)=>({title,module:'Fragrance',price:4200+500*i,text:'Eau de parfum · 50 ml'}))})
 if(kind==='arcade')Object.assign(base,{brand:'Your brand',title:'Your own arcade',description:'Choose the games and branding for your website.',tag:'Arcade request',button:'View games',heading:'Game selection',layout:'bold',color:'#333387',items:games.map(title=>({title}))})
 return base
}
let kind=new URLSearchParams(location.search).get('type')
if(!Object.hasOwn(samples,kind))kind='website'
let p,tab=0,historyBack=[],future=[],timer,last='',lastTime=0,revision=0
const key=()=> 'bc.studio.v1.'+kind
function valid(q){return q&&(!q.library||Array.isArray(q.library)&&q.library.length<=100&&q.library.every(d=>d&&typeof d==='object'&&typeof d.id==='string'&&typeof d.pdf==='string'))&&q.version===1&&Object.hasOwn(samples,q.kind)&&Array.isArray(q.items)&&q.items.length<=100&&q.items.every(r=>r&&typeof r==='object'&&!Array.isArray(r))&&Array.isArray(q.features)}
const add=[
['Restaurant','Island Table','A taste of home.','Join us for jerk chicken, garden sides and Sunday lunch.','Our menu|Reservations|Catering','#773620'],
['Fitness','Move Club','Find your rhythm.','Small group workouts and personal coaching in Montego Bay.','Classes|Coaching|Membership','#142937'],
['Boutique','Marigold','Carry something special.','Everyday pieces with a Caribbean spirit.','New arrivals|Collections|Visit us','#813e29'],
['Fragrance','Salt & Grove','Take the coast home.','Discover island-inspired scents.','Collection|Our story|Stockists','#77471f'],
['Entertainment','Play House','Make time for fun.','Plan a party or bring your friends for a games night.','Games|Packages|Opening hours','#462195'],
['Guest house','Villa Sol','Wake up by the sea.','Plan a quiet getaway on the north coast.','Rooms|Local experiences|Book a stay','#105366'],
['Weddings','Petal & Palm','Your day, beautifully planned.','Celebrations from intimate garden ceremonies to seaside receptions.','Planning|Flowers|Meet us','#74445a'],
['Tutoring','Bright Steps','Learn at your pace.','One-to-one lessons for students across Jamaica.','Subjects|Teachers|Schedule','#234487'],
['Coaching','Next Chapter','Make your next move.','Personal coaching for entrepreneurs.','Sessions|Workshops|Contact','#493066'],
['Landscaping','Green Yard','Make room for nature.','Design and maintain your own tropical retreat.','Gardens|Maintenance|Consultations','#285538'],
['Catering','The Lunch Box','Lunch is sorted.','Fresh menus for offices, birthdays and family gatherings.','Menu|Group orders|Delivery','#723720'],
['Creative agency','Frame Studio','Give your brand a voice.','Photography and creative direction for local brands.','Portfolio|Our process|Request a shoot','#21324b'],
['Charity','Helping Hands','Share what you can.','Join neighbours supporting local gardens and food drives.','Our projects|Volunteer|Donate','#204f45']]
const blank=presets.pop();presets.push(...add,blank)
const tiles=[0,1,2,4,3,5,6,7,8,9,10,11,12,13,14,15,3,9,7,5,6,11,8,6,null]
const looks=['cinema','arch','magazine','cover','split','bold','postcard','portrait','stripe','arch','stripe','postcard','stripe','magazine','portrait','cinema','center','cover','split','portrait','arch','bold','magazine','postcard','split']
const styles={cinema:'Photo backdrop',arch:'Arch',split:'Side by side',magazine:'Magazine',portrait:'Circle',stripe:'Slant',center:'Centred',cover:'Full cover',bold:'Bold colour',postcard:'Postcard'}
const courseCatalogue=[{"title":"HIV and Syphilis 101","category":"Public health","description":"Understand the basics of HIV and syphilis, including transmission, prevention, treatment and testing. Editable adaptation of our original course.","color":"#245e95","items":[{"module":"HIV","title":"HIV 1: What is HIV?","text":"🧬 What is HIV?\n\nHIV is a germ (a virus) that can make the body's defence system weak.\n\nYour body has “soldiers” that fight sickness. HIV attacks those soldiers.\n\nEasy words:\n\nVirus (germ): Something very small that can make you sick.\n\nDefence system: How your body fights sickness.\n\n⚕️ HIV and AIDS (not the same)\n\n• HIV is the germ.\n\n• AIDS is when HIV is very advanced and the body gets very weak.\n\n• Many people with HIV do not reach AIDS if they take treatment.\n\n💊 Treatment can help\n\n• HIV medicine helps the virus get very low in the body.\n\n• When the virus is very low, you can live a long life.\n\n• When the virus is very low (undetectable), you do not pass HIV to a sex partner.\n\nEasy words:\n\nUndetectable: So low that a test cannot find much virus.\n\nPass on: Give the infection to someone else.\n\n🎯 Tap to see answers\n\nCan HIV be cured? 👇\n\nRight now, there is no full cure. But medicine can control HIV very well.\n\nCan a person with HIV look healthy? 👇\n\nYes. You cannot know by looking. Testing is the only way.\n\nCan people with HIV live long? 👇\n\nYes. With treatment and clinic visits, many people live long, normal lives.","question":"HIV is a…","options":"Type of bacteria\nType of virus (germ)\nType of worm\nType of food poisoning","correct":"2"},{"module":"HIV","title":"HIV 2: How HIV Can Pass On","text":"🩸 How HIV can pass on\n\nHIV can pass on when certain body fluids from a person with HIV enter another person's body.\n\n• Blood\n\n• Semen (fluid from a man during sex)\n\n• Vaginal fluid (fluid from a woman during sex)\n\n• Fluid from the bottom (rectal fluid)\n\n• Breast milk (from mother to baby)\n\nEasy words:\n\nFluid from the bottom: Rectal fluid (inside the bottom area).\n\nSex without a condom: Unprotected sex.\n\nPass on: Give the infection to someone else.\n\n✅ Common ways it can happen\n\n• Sex without a condom (especially anal sex)\n\n• Sharing needles or syringes\n\n• Mother to baby during pregnancy, birth, or breastfeeding (if not treated)\n\n❌ What does NOT pass HIV\n\nHIV does NOT pass on through normal everyday contact.\n\nCan Pass HIV\n\nCannot Pass HIV\n\nDrag the cards to the right side.\n\n🤰 Mother to baby\n\nIf a pregnant mother with HIV gets treatment early, the chance of passing HIV to the baby can be very low.\n\nSimple tip: If pregnant, test early and go to the clinic. Treatment protects both mother and baby.","question":"Which one CAN pass HIV?","options":"Sweat\nTears\nSemen\nSaliva","correct":"3"},{"module":"HIV","title":"HIV 3: How to Protect Yourself","text":"🛡️ Simple ways to protect yourself\n\n• Use condoms every time for sex.\n\n• Test for HIV and other STIs.\n\n• If you have HIV, take treatment every day.\n\n• If you are HIV negative and at risk, ask the clinic about PrEP.\n\n• If you had a scary moment (possible exposure), go to the clinic fast for PEP.\n\nEasy words:\n\nPrEP: Pills to help prevent HIV (for HIV negative persons at risk).\n\nPEP: Emergency pills after possible exposure (go ASAP).\n\nExposure: A moment when HIV could enter the body.\n\n⏰ Important about PEP\n\nPEP works best when started quickly. Do not wait.\n\nRemember: PEP should start within 3 days (72 hours).\n\n🎯 Tap to see answers\n\nDo condoms help? 👇\n\nYes. When used the right way, condoms greatly lower HIV and STI risk.\n\nIf my partner “looks clean,” do I still need protection? 👇\n\nYes. You cannot know by looking. Use condoms and test.\n\nDoes testing help? 👇\n\nYes. Testing helps you know your status and get help early.","question":"Which one is a simple way to protect from HIV during sex?","options":"Drink bush tea\nUse condoms\nTake sleeping tablets\nWash with bleach","correct":"2"},{"module":"HIV","title":"HIV 4: Treatment (Medicine)","text":"💊 HIV treatment\n\nHIV is treated with daily medicine (ART).\n\n• Medicine lowers the virus in the body.\n\n• Medicine helps you stay strong and healthy.\n\n• Medicine helps stop passing HIV to sex partners when virus is very low.\n\nEasy words:\n\nART: HIV medicine taken every day.\n\nClinic follow-up: Come back to the clinic for checks.\n\n✅ Taking medicine the right way\n\n• Take it every day.\n\n• Try to take it the same time daily.\n\n• If side effects trouble you, tell the nurse/doctor.\n\n• Do your blood tests when the clinic says.\n\n❤️ Living well\n\n• Eat as best as you can.\n\n• Get rest.\n\n• Talk to someone you trust if you feel stressed.\n\n• Keep clinic visits.","question":"HIV medicine is usually taken…","options":"Once a year\nOnly when you feel sick\nEvery day\nOnly on weekends","correct":"3"},{"module":"Syphilis","title":"Syphilis 1: What is Syphilis?","text":"🦠 What is syphilis?\n\nSyphilis is an STI (a sickness that can pass during sex).\n\nIt is caused by a germ (a bacteria). The good news: syphilis can be cured with the right medicine.\n\nEasy words:\n\nSTI: A sickness that can pass during sex.\n\nBacteria: A type of germ that can be treated with antibiotics.\n\nAntibiotics: Medicine that kills bacteria.\n\n⚠️ Why it matters\n\nIf syphilis is not treated, it can later damage the body.\n\n• It can harm the brain and nerves.\n\n• It can harm the heart.\n\n• It can cause serious problems in pregnancy and babies.\n\n🤰 Pregnancy\n\nSyphilis can pass from a pregnant mother to the baby.\n\nSimple tip: Pregnant? Test early. Treatment can protect the baby.","question":"Syphilis is…","options":"A cold\nAn STI\nA foot fungus\nA headache","correct":"2"},{"module":"Syphilis","title":"Syphilis 2: Signs and Stages (Simple)","text":"📌 Syphilis can come in stages\n\nSome people see signs. Some people see nothing. That is why testing is important.\n\nEasy words:\n\nStage: A step in how an illness changes over time.\n\nSore: A break in the skin, like a small wound.\n\nRash: Spots or bumps on the skin.\n\n1️⃣ First stage (early)\n\n• A sore can show up where the germ entered (private parts, mouth, or bottom).\n\n• The sore may not hurt.\n\n• The sore can go away, but the germ can still be inside.\n\n2️⃣ Next stage\n\n• Rash on skin (sometimes on palms and soles).\n\n• Fever or feeling tired.\n\n• Swollen glands (like lumps in neck/groin).\n\n3️⃣ Quiet stage\n\nYou may feel fine, but the germ can still be there. Testing and treatment still needed.\n\n4️⃣ Late stage (if not treated)\n\nOver years, it can damage the brain, nerves, eyes, or heart.\n\nSimple message: Don’t wait. Test and treat early.","question":"A syphilis sore can be…","options":"Always very painful\nAlways on the hand\nPainless (may not hurt)\nOnly on the foot","correct":"3"},{"module":"Syphilis","title":"Syphilis 3: How Syphilis Can Pass On","text":"🔄 How syphilis can pass on\n\nSyphilis can pass on by touching a syphilis sore during sex.\n\n• Vaginal sex\n\n• Anal sex\n\n• Oral sex\n\nEasy words:\n\nPass on: Give the infection to someone else.\n\nSex without a condom: Unprotected sex.\n\n🤰 Mother to baby\n\nSyphilis can pass from a pregnant mother to the baby during pregnancy or birth.\n\n❌ What does NOT pass syphilis\n\n• Hugging\n\n• Sharing food\n\n• Sharing toilets\n\n• Swimming pool\n\n• Mosquito bites\n\n🔗 Syphilis and HIV\n\nSyphilis sores can make it easier for HIV to pass during sex. That is why testing is important.","question":"Syphilis mainly passes on by…","options":"Touching a sore during sex\nCoughing\nSharing a towel\nSharing a plate","correct":"1"},{"module":"Syphilis","title":"Syphilis 4: Treatment and Protection","text":"💉 Treatment\n\nSyphilis is treated at the clinic with antibiotics (often an injection).\n\n• Do not self-treat.\n\n• Finish what the clinic gives you.\n\n• Come back for follow-up tests.\n\nEasy words:\n\nFollow-up: Come back to check that you are cured.\n\nAntibiotics: Medicine that kills bacteria germs.\n\n🛡️ Protect yourself\n\n• Use condoms for sex.\n\n• Test often if sexually active.\n\n• If you have symptoms, go to the clinic quickly.\n\n• Partners should test and treat too (to stop passing back and forth).\n\n🤝 Partner care\n\nIf you have syphilis, your sex partner(s) should be told and helped to test/treat.\n\nSimple reason: If only one person treats, the infection can come back from the partner.","question":"Syphilis treatment is usually…","options":"A clinic antibiotic (often injection)\nA sugar drink\nA soap bath\nA cough syrup","correct":"1"}]},{"title":"AI Fluency for Everyday Work","category":"Digital skills","description":"Build practical confidence using AI responsibly, safely and effectively at work.","color":"#304d88","items":[{"title":"AI fundamentals","module":"Recognise what generative AI can and cannot do.","text":"Generative AI can produce drafts, summaries and suggestions. It can also invent facts or miss context. Treat output as a starting point, not an authority.\n\nActivity: identify one routine task where a draft could save time and one where expert judgment is essential.","question":"Which task still needs human judgment?","options":"Approving an important decision\nFormatting a draft","correct":"1"},{"title":"Writing effective prompts","module":"Give AI a goal, context, constraints and an output format.","text":"Compare a vague request with a specific instruction. Add the audience, purpose, source material and desired format. Review the first answer and refine your prompt.\n\nPractice: ask for a concise meeting agenda using only the supplied notes.","question":"What makes a prompt more useful?","options":"Repeating the same vague request\nRelevant context and clear instructions","correct":"2"},{"title":"Checking accuracy","module":"Verify facts, calculations and references before reuse.","text":"Check dates, figures, quotations and claims against the original source. Distinguish direct evidence from inference. If the model cannot verify a claim, keep it marked as uncertain.","question":"What should you do before sharing an AI-generated report?","options":"Verify its material claims\nAssume polished writing means accuracy","correct":"1"},{"title":"Privacy and safe use","module":"Protect confidential and personal information.","text":"Follow your employer’s AI and data policies. Use approved systems, minimise personal data and remove unnecessary identifiers. Do not upload confidential files unless authorised.\n\nScenario: a colleague wants to paste a client list into a public chatbot. Suggest a safer alternative.","question":"What is the safer response?","options":"Upload the full list immediately\nUse an approved tool and minimise identifiable data","correct":"2"},{"title":"Applying AI responsibly","module":"Design a workflow with review and accountability.","text":"Choose a low-risk use case. Define the inputs, quality checks, human reviewer and expected result. Record limitations and revise the workflow after testing.","question":"Who remains responsible for an approved work product?","options":"The person or organisation approving it\nThe chatbot alone","correct":"1"}]},{"title":"Professionalism in the Workplace","category":"Professional development","description":"Develop reliable professional habits, ethical judgment and respectful workplace conduct.","color":"#244d60","items":[{"title":"Professional conduct","module":"Understand the behaviours that build workplace trust.","text":"Professionalism is demonstrated by reliability, respect, preparation and accountability. Arrive ready, follow agreed procedures and communicate changes early.","question":"What demonstrates professionalism?","options":"Communicate early if a deadline is at risk\nHide a missed deadline","correct":"1"},{"title":"Communication and etiquette","module":"Communicate clearly across workplace roles.","text":"Use a respectful tone, choose an appropriate channel and state the purpose of your message. Listen before responding and confirm important agreements in writing.","question":"What is a good response to an unclear instruction?","options":"Guess and blame the sender\nAsk for clarification","correct":"2"},{"title":"Ethics and confidentiality","module":"Recognise boundaries and handle sensitive information responsibly.","text":"Access information only for authorised duties. Disclose conflicts of interest through the proper channel. Avoid sharing confidential details casually, even with colleagues who do not need them.","question":"How should sensitive information be handled?","options":"Share only with authorised people who need it\nDiscuss it in public spaces","correct":"1"},{"title":"Accountability and feedback","module":"Respond constructively when mistakes occur.","text":"Acknowledge mistakes promptly, follow reporting procedures, correct what you can and learn from feedback. Separate the issue from the person.","question":"What is the best first response to a mistake?","options":"Conceal it\nAcknowledge it and follow the appropriate procedure","correct":"2"},{"title":"Professional growth","module":"Set an achievable improvement goal.","text":"Identify a skill to develop, agree on a practical action and seek feedback. Review your progress at a specific time.","question":"Which goal is actionable?","options":"Practise concise handovers and ask for feedback next week\nBecome perfect overnight","correct":"1"}]},{"title":"Communicating with Children with Additional Needs","category":"Inclusive education","description":"An introductory, strengths-based course for caregivers, educators and support staff. Not clinical training.","color":"#376e70","items":[{"title":"Respect and individual preferences","module":"Recognise that children communicate in different ways.","text":"Communication may include speech, gestures, signs, pictures, movement or assistive devices. Learn the child’s preferences and respect every meaningful communication attempt. Avoid assuming that limited speech means limited understanding.","question":"Which response respects a child's communication?","options":"Acknowledge their preferred communication method\nRequire speech before responding","correct":"1"},{"title":"Observe, listen and allow time","module":"Support communication through responsive interactions.","text":"Follow the child’s interests, reduce distractions if helpful and allow processing time. Offer manageable choices and notice whether the child wishes to continue or take a break.","question":"What helps a child who needs processing time?","options":"Repeat the question rapidly\nAllow time to respond","correct":"2"},{"title":"Visual supports and AAC","module":"Recognise ways to support understanding and expression.","text":"Pictures, objects, gestures and augmentative and alternative communication can support expression and understanding. Model their use naturally; consult the child’s caregivers and qualified professionals about individual strategies.","question":"How should a communication aid be treated?","options":"As a valid way for the child to communicate\nAs a reward only after speaking","correct":"1"},{"title":"Everyday participation","module":"Create opportunities for communication in daily activities.","text":"Offer meaningful choices during play and routines. Respond to requests for help, more, stopping and breaks. Support autonomy without pressuring the child to perform.","question":"What should you do when a child requests a break?","options":"Ignore it until the activity is finished\nAcknowledge and support the request","correct":"2"},{"title":"Working with families and specialists","module":"Use consistent supports while respecting professional boundaries.","text":"Discuss successful strategies with caregivers and the child's support team. Record helpful observations without labelling or diagnosing the child. Seek qualified guidance when concerns arise.","question":"Who can provide individual clinical communication assessment?","options":"A qualified speech-language professional\nAny untrained course participant","correct":"1"}]},{"title":"Data Privacy and Cybersecurity Essentials","category":"Digital safety","description":"Recognise common digital risks and protect personal and organisational information.","color":"#315878","items":[{"title":"Protecting information","module":"Recognise sensitive information and minimise access.","text":"Use authorised systems and share only what is necessary. Confirm the intended recipient and follow retention and disposal policies.","question":"Which is a safer practice?","options":"Limit access to people who need it\nShare confidential files with everyone","correct":"1"},{"title":"Passwords and account security","module":"Strengthen account protection.","text":"Use unique passwords, a trusted password manager and multi-factor authentication where available. Never share one-time codes with callers or messages.","question":"What reduces account compromise risk?","options":"Reuse the same password everywhere\nUnique passwords and multi-factor authentication","correct":"2"},{"title":"Recognising phishing","module":"Verify suspicious communications before acting.","text":"Unexpected attachments, urgent payment requests and requests for credentials may be warning signs. Verify independently using known contact details.","question":"What should you do with an unexpected payment request?","options":"Confirm using a known contact channel\nClick its link immediately","correct":"1"},{"title":"Responding to incidents","module":"Report problems promptly through approved channels.","text":"If you suspect a breach, stop the risky action, follow your organisation’s incident procedure and preserve relevant information. Do not conceal a mistake.","question":"What is an appropriate response to suspected phishing?","options":"Delete all evidence and tell nobody\nReport it promptly","correct":"2"}]},{"title":"Customer Service and Service Excellence","category":"Professional development","description":"Develop respectful, accessible and solution-focused service delivery.","color":"#94622c","items":[{"title":"Understanding service needs","module":"Identify what the customer is trying to achieve.","text":"Ask open questions, listen without interruption and confirm the need before suggesting next steps.","question":"What comes first?","options":"Understand the person's need\nAssume the solution","correct":"1"},{"title":"Accessible communication","module":"Adapt your communication to the person.","text":"Use clear language, explain unfamiliar terms and check understanding. Offer appropriate alternatives for people who need different communication formats.","question":"What helps make instructions accessible?","options":"More unexplained jargon\nClear language and checking understanding","correct":"2"},{"title":"Managing complaints","module":"Respond professionally to dissatisfaction.","text":"Acknowledge the concern, establish the facts and explain what can be done. Escalate according to the organisation’s process.","question":"How should you respond to a complaint?","options":"Listen and explain realistic next steps\nPromise an outcome you cannot guarantee","correct":"1"},{"title":"Improving service quality","module":"Use feedback to identify practical improvements.","text":"Look for recurring concerns, agree on an improvement and measure whether it helps. Protect the privacy of customers when sharing feedback.","question":"What makes feedback useful?","options":"Ignoring patterns\nUsing it to test an improvement","correct":"2"}]},{"title":"Leadership and Team Management","category":"Leadership","description":"Build practical skills in delegation, feedback, teamwork and decision-making.","color":"#635080","items":[{"title":"Leading with purpose","module":"Establish clear priorities and expectations.","text":"Explain why a task matters, define the expected result and invite questions. Model the standards you expect from others.","question":"What helps a team work towards a goal?","options":"Clear expectations and shared purpose\nKeeping priorities secret","correct":"1"},{"title":"Delegation and support","module":"Match responsibilities to skills and resources.","text":"Agree on the task, authority, deadline and check-in points. Provide support without taking over unnecessarily.","question":"What should delegation include?","options":"An unexplained task with no deadline\nA clear outcome and appropriate support","correct":"2"},{"title":"Feedback and development","module":"Give specific, constructive feedback.","text":"Describe the behaviour, explain its impact and agree on a practical next step. Invite the team member’s perspective.","question":"Which feedback is constructive?","options":"Specific observations and an agreed improvement\nA personal insult","correct":"1"},{"title":"Conflict and decision-making","module":"Listen fairly and make accountable decisions.","text":"Clarify the issue, hear relevant perspectives and assess options. Document significant decisions and follow organisational procedures.","question":"How should a leader handle a disagreement?","options":"Automatically favour a friend\nListen to relevant perspectives and clarify the issue","correct":"2"}]},{"title":"Child Safeguarding Awareness","category":"Safeguarding","description":"Introductory awareness of safe boundaries, recognising concerns and responsible reporting; not a substitute for local policy or training.","color":"#82576a","items":[{"title":"Safe environments","module":"Recognise the importance of protecting children's dignity and safety.","text":"Maintain appropriate boundaries and follow your organisation's safeguarding rules. Avoid isolated or unauthorised interactions and use approved communication channels.","question":"What supports a safe environment?","options":"Following safeguarding procedures\nIgnoring boundaries","correct":"1"},{"title":"Responding to concerns","module":"Listen calmly and avoid conducting your own investigation.","text":"If a child shares a concern, listen, take it seriously and avoid promising secrecy. Follow the applicable safeguarding procedure and seek urgent help if there is immediate danger.","question":"What should you avoid promising?","options":"That you will listen\nAbsolute secrecy","correct":"2"},{"title":"Recording and reporting","module":"Communicate factual observations through approved reporting channels.","text":"Record relevant facts accurately and protect confidentiality. Do not speculate or confront an alleged perpetrator. Use the appropriate reporting process.","question":"What belongs in a safeguarding record?","options":"Factual observations and relevant details\nRumours presented as facts","correct":"1"},{"title":"Building a safeguarding culture","module":"Identify risks and promote accountability.","text":"Know the responsible safeguarding contacts, participate in training and raise concerns promptly. Review the applicable local law and institutional reporting policy.","question":"What should staff know before working with children?","options":"Only the timetable\nTheir safeguarding contacts and reporting procedure","correct":"2"}]},{"title":"Research and Data Literacy","category":"Academic and research skills","description":"Develop practical skills for interpreting evidence, data quality and communicating findings.","color":"#3e607f","items":[{"title":"Asking a research question","module":"Form a focused question with a clear purpose.","text":"Identify the population, issue and intended outcome. Choose a question that can be answered with suitable data and methods.","question":"Which is a focused question?","options":"What proportion of participants completed training?\nWhat about everything?","correct":"1"},{"title":"Data quality and ethics","module":"Recognise missing, duplicated and inconsistent records.","text":"Define variables, check records and protect confidential information. Document exclusions and corrections rather than silently changing data.","question":"What should you do with missing data?","options":"Invent a value without disclosure\nDocument and assess it","correct":"2"},{"title":"Interpreting results","module":"Distinguish counts, proportions and associations.","text":"Always identify the denominator when reporting a proportion. An association does not by itself prove causation. Consider uncertainty and potential biases.","question":"What is required to interpret a percentage?","options":"The denominator and context\nOnly its colour on a graph","correct":"1"},{"title":"Communicating findings","module":"Present evidence accurately and clearly.","text":"Use appropriate tables or graphs, state limitations and link conclusions to the results. Distinguish observation from interpretation.","question":"What should a research summary include?","options":"Only favourable results\nFindings and relevant limitations","correct":"2"}]},{"title":"Monitoring and Evaluation Fundamentals","category":"Programme management","description":"Plan measurable outcomes, choose indicators and use evidence to improve programmes.","color":"#346b58","items":[{"title":"Programme logic","module":"Connect activities to outputs and outcomes.","text":"A simple logic model links resources, activities, outputs and intended outcomes. Identify assumptions that may affect results.","question":"Which is an output?","options":"Number of people trained\nLong-term improvement in health","correct":"1"},{"title":"Designing indicators","module":"Choose measures that match the intended result.","text":"Define what is measured, the data source, denominator when applicable and collection frequency. Select indicators that are feasible and meaningful.","question":"What makes an indicator interpretable?","options":"An attractive name only\nA clear definition and data source","correct":"2"},{"title":"Collecting and reviewing data","module":"Check quality and interpret changes carefully.","text":"Use consistent definitions, verify completeness and consider changes in reporting or context. Discuss unexpected findings with relevant stakeholders.","question":"What should you do before comparing periods?","options":"Check that definitions are consistent\nAssume every difference is real","correct":"1"},{"title":"Using findings to improve","module":"Turn monitoring information into action.","text":"Identify a gap, select a feasible change and agree on responsibility and timing. Review subsequent results and adapt.","question":"What is a productive use of monitoring?","options":"Collect data without ever using it\nTest and review an improvement","correct":"2"}]}];
const subjects=courseCatalogue.map(q=>[0,q.title,q.title,q.description,q.category]);
const stores=[[14,'Fragrance','Golden Hour|Sea Mist|Wild Ginger',4200],[1,'Bakery','Chocolate cake|Birthday cake|Cupcake box',3500],[13,'Boutique','Weekend bag|Tote bag|Mini clutch',5400],[11,'Restaurant','Jerk chicken|Lunch special|Family platter',1250],[12,'Fitness','Day pass|Training session|Monthly pass',1800],[9,'Flowers','Bridal bouquet|Table arrangement|Garden bouquet',6000]]
const gameSets=[['All games',games],['Sports & racing',[games[0],games[5],games[9],games[10]]],['Puzzles',[games[7],games[8],games[12]]],['Adventure',[games[3],games[4],games[11]]]]
const titles={website:'website',shop:'store',course:'course',arcade:'arcade'}
const palette=['#153758','#2256b4','#075e50','#682c92','#9a365d','#9c451d','#222222','#957124']
function layout(q,l){q.design=2;q.layout=['split','cover','center','bold'].includes(l)?l:'split';q.look=q.layout===l?'':l}
const additions=[
['Barbershop','Kingston Cut','Sharp from every angle.','Fresh fades and beard care in the heart of town.','Haircuts|Beard care|Walk-ins','#34231a','magazine','Choose a cut and show us your inspiration.|Ask for a trim or a tidy line-up.|Call ahead to check the wait.'],
['Airport transfers','Coastline Rides','Your ride is ready.','Private transfers and island tours from Montego Bay.','Airport pickup|Day trips|Group travel','#104879','Share your flight number and destination.|Choose a route for your day out.|Tell us how many passengers and bags.'],
['Hotel','Ocean House','Wake up to sea views.','Come for a weekend and settle into island life.','Suites|Dining|Explore','#164e5a','cinema','A private balcony and space to unwind.|Start your day with a Jamaican breakfast.|Discover beaches and local attractions.'],
['Juice bar','Sundown','Fresh fruit. Ocean air.','Meet us for tropical juice, mocktails and sunset views.','Juices|Sunset specials|Private events','#a23925','postcard','Try our passion fruit and mango blend.|See what is in season today.|Book the terrace for your group.'],
['Florist','Bloom & Fern','Send a little joy.','Hand-tied bouquets for celebrations and everyday surprises.','Bouquets|Weddings|Delivery','#633747','arch','Choose bright tropical colours or soft pastels.|Plan your flowers with our team.|Share a date and delivery area.'],
['Farm','Hilltop Harvest','Picked this morning.','A weekly basket of local fruit, herbs and vegetables.','Farm boxes|Market days|Wholesale','#285232','split','Choose a family box or a smaller selection.|Find us at the Saturday market.|Ask about supply for your restaurant.'],
['Fashion','Cane & Cotton','Island colour, your way.','Breezy separates and statement prints made for warm days.','New arrivals|Size guide|Fittings','#7f3146','portrait','Explore the latest prints.|Ask us about measurements and fit.|Plan a visit to the studio.'],
['Auto repair','Roadside Garage','Get back on the road.','Book your next service and tell us what needs attention.','Maintenance|Inspections|Book a visit','#132f57','stripe','Arrange a routine service.|Tell us your vehicle make and model.|Choose a preferred day and time.'],
['Music','Echo Bay','Live from the island.','Discover our latest music and join the next show.','Music|Live dates|Bookings','#472061','cinema','Listen to our latest release.|Find the next performance.|Contact the band for your event.'],
['Church','Grace Community','A place to belong.','Join us for worship, fellowship and service.','Sunday worship|Ministries|Visit us','#2b4074','arch','Visitors and families are welcome.|Find a group that shares your interests.|Ask about service times and directions.'],
['Private chef','The Chef’s Table','Dinner at your place.','Custom menus for family gatherings and special evenings.','Menus|Celebrations|Enquiries','#503122','bold','Choose your favourite flavours.|Plan an intimate dinner or larger gathering.|Share the date and size of your group.'],
['Spa','Still Waters','A little time for you.','Discover a quiet retreat surrounded by tropical greenery.','Treatments|Gift cards|Appointments','#305441','magazine','Choose your favourite way to unwind.|Surprise someone with a spa day.|Tell us when you would like to visit.'],
['Home décor','Wood & Woven','Bring the outside in.','Furniture and finishing touches inspired by the Caribbean.','Furniture|Styling|Delivery','#784026','cover','Find a piece for your favourite room.|Get help choosing colours and textures.|Ask about delivery to your parish.'],
['Jewellery','Luna Gold','Little pieces of light.','Discover jewellery for everyday wear and special gifts.','Rings|Earrings|Gifts','#714420','arch','Choose a statement piece or simple band.|Find hoops and drops for every day.|Ask us about gift wrapping.'],
['Electrical services','Brightline','Power for your project.','Residential and commercial service appointments.','Homes|Businesses|Request a visit','#183f60','stripe','Plan your next home upgrade.|Discuss work for your premises.|Share your location and preferred date.'],
['Bookkeeping','Harbour Books','Stay on top of the numbers.','Organised records for small businesses and independent professionals.','Monthly books|Reports|Consultations','#203c50','split','Keep a consistent monthly routine.|Review business activity at a glance.|Arrange an introductory conversation.']]
additions[1].splice(6,0,'cover')
presets.pop();tiles.pop();looks.pop()
additions.forEach((a,i)=>{presets.push(a.slice(0,6));tiles.push(i+16);looks.push(a[6])})
presets.push(blank);tiles.push(null);looks.push('split')
stores.push([28,'Bouquets','Tropical bouquet|Birthday flowers|Wedding flowers',3200],[29,'Farm shop','Harvest basket|Family box|Market bundle',1800],[30,'Clothing','Summer dress|Island print|Linen set',5200],[37,'Jewellery','Gold hoops|Stacking rings|Gift set',2900],[36,'Home décor','Side table|Reading chair|Living room set',11500],[27,'Fresh drinks','Mango juice|Passion fruit|Tropical pitcher',550])
const photos=['Beach','Cake','Beauty','Villa','Clinic','Consultant','Community','Student','Camera','Wedding','Construction','Food','Fitness','Handbag','Perfume','Arcade',...additions.map(x=>x[0])]
const subjectsMedia={0:[0,11,19],1:[1,26,9],2:[27,2,20],3:[4,5,3],4:[3,18,28],5:[5,31,7],6:[6,21,20],7:[7,8,6],8:[8,9,24],9:[9,20,19],10:[10,28,30],11:[11,26,19],12:[12,5,7],13:[22,13,29],14:[14,20,13],15:[15,24,19],16:[18,0,3],17:[9,20,8],18:[7,5,31],19:[5,7,31],20:[6,21,20],21:[11,26,17],22:[8,24,22],23:[6,21,7],25:[17,0,18],26:[18,11,0],27:[19,21,9],28:[20,9,17],29:[21,6,26],30:[22,13,29],34:[11,9,26],35:[27,20,2],36:[28,3,18]}
const gameNotes=['Race along the coast','Keep the ball in play','Collect mangoes','Jump between clouds','Swim through the reef','Play football','Stack the blocks','Match the pairs','Combine numbers','Race on sand','Dodge obstacles','Explore space','Match colours']
function enrich(q,n){
 q.edition=3;q.cards='grid'
 if(kind==='website'&&n<40){
 q.heading=presets[n][4].split('|')[0]===q.tag?'Discover more':(['Our tours','From the bakery','Our services','Plan your visit','Find your home','How we help','Get involved','Explore our school','Selected work','Plan your event','Our services','At the table'][n]||'Explore our services')
 q.button=({0:'Find a tour',1:'See the menu',2:'Explore treatments',4:'View properties',8:'Browse my work',11:'See the menu',16:'Explore rooms',24:'See our services',25:'Plan your ride',26:'Explore the hotel',31:'Plan your visit',32:'Discover the music',33:'Plan a visit',35:'Explore treatments'})[n]||'Explore'
 q.items.forEach((r,j)=>{if(n>=24)r.text=additions[n-24][7].split('|')[j];r.tile=subjectsMedia[n]?.[j]??null})
 }
 if(kind==='shop'){q.items.forEach((r,j)=>{r.text=['Our featured pick.','A customer favourite.','A choice for special occasions.'][j]});q.heading='Shop the collection'}
 if(kind==='arcade')q.items.forEach(r=>r.text=gameNotes[games.indexOf(r.title)])
 return q
}


function make(i){
 const n=kind==='course'?subjects[i][0]:kind==='shop'?stores[i][0]:kind==='arcade'?15:i
 const q=fresh(kind,n)
 q.tile=tiles[n];q.scale=1;q.curve=2;q.color=presets[n][5];q.font=[5,7,10,12,15].includes(n)?'1':'0'
 layout(q,looks[n])
 if(kind==='website'){q.pages='together';q.items.forEach((r,j)=>{if(!r.text)r.text=detailsFor(n,j)})}
 if(kind==='course'){
 const source=courseCatalogue[i];
 Object.assign(q,{brand:'Beginning Concepts',tag:source.category,title:source.title,description:source.description,color:source.color,button:'Start learning',footer:'Beginning Concepts · Learning Studio',signer:'Beginning Concepts',tile:null,layout:'split',look:'',illustration:BCArt.cover(i),illustrationAlt:BCArt.coverAlt(i),items:source.items.map((r,j)=>({...r,illustration:BCArt.lesson(i,j),illustrationAlt:BCArt.lessonAlt(i,j)}))})
 }
 if(kind==='shop'){
 const [,tag,items,price]=stores[i]
 Object.assign(q,{brand:presets[n][1],title:presets[n][2],description:presets[n][3],tag,items:items.split('|').map((title,j)=>({title,module:tag,price:price*(j+1),text:'',tile:j?null:tiles[n]}))})
 }
 if(kind==='arcade'){q.items=gameSets[i][1].map(title=>({title}));q.title=gameSets[i][0];q.color=['#38269c','#103b71','#6b277d','#16585d'][i];layout(q,['cinema','stripe','postcard','bold'][i])}
 return enrich(q,n)
}
const chosen=q=>q.look||q.layout
const safe=v=>/^#[a-f0-9]{6}$/i.test(v)?v:'#173956'
const photo=q=>typeof q.photo==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(q.photo)?q.photo:Number.isInteger(q.tile)&&q.tile>=0&&q.tile<32?'photos/'+q.tile+'.webp':''
function scene(q,small=false){
 if(q.kind==='course'){
 const artwork=photo(q)||(/^data:image\/svg\+xml;charset=utf-8,[^"<>]+$/.test(q.illustration||'')?q.illustration:'');
 return `<div class="scene course-illustrated ${small?'compact':''}" style="--t:${safe(q.color)}">${artwork?`<img src="${esc(artwork)}" alt="${esc(q.illustrationAlt||'Course illustration')}" loading="lazy">`:''}<div class="course-art-meta"><small>${esc(q.tag||'Online course')}</small><b>${q.items.length} modules</b></div>${small?`<div class="course-art-title">${esc(q.title||'Your course')}</div>`:''}</div>`;
 }

 return `<div class="scene ${Object.hasOwn(styles,chosen(q))?chosen(q):'split'} ${small?'compact':''}" style="--t:${safe(q.color)}">${photo(q)?`<img alt="" src="${photo(q)}">`:''}<span><small>${esc(String(q.brand||'Your name').slice(0,24))}</small><strong>${esc(String(q.title||'Your headline').slice(0,42))}</strong><i></i></span></div>`
}
let saved=false,inGallery=true,group=0,selected=0,noticeTimer
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').hidden=true,3800)}
function menu(show){$('drawer').hidden=!show;$('menu').setAttribute('aria-expanded',show)}
$('menu').onclick=()=>menu($('drawer').hidden)
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
const byId=id=>document.getElementById(id)
const icons={
 heart:'M12 21 3.2 12.2C-2 6 6 0 12 6c6-6 14 0 8.8 6.2Z',
 search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0ZM15 15l6 6',
 edit:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 folder:'M2 6Q2 4 4 4H9L11 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z',
 plus:'M12 4v16M4 12h16',
 paint:'M3 5h18v7H3ZM18 12v3h-6v6',
 arrow:'M4 12h16m-7-7 7 7-7 7'
}
function icon(k){return `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`}
let heartOnly=false,brandLogo='',editing=false,editIndex=-1,editKey='',changePhoto,activeFrame=0
let libraryOpen=false
const favourites={}
function fav(){
 if(!favourites[kind]){
 let a=[]
 try{a=JSON.parse(localStorage.getItem(key()+'.hearts')||'[]')}catch{}
 favourites[kind]=new Set(Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<count()):[])
 }
 return favourites[kind]
}
function count(){return {website:presets,course:subjects,shop:stores,arcade:gameSets}[kind].length}
function flipHeart(i){
 const set=fav()
 if(set.has(i))set.delete(i);else set.add(i)
 try{localStorage.setItem(key()+'.hearts',JSON.stringify([...set]))}catch{notify('Saved for this visit only.')}
 if(!set.size)heartOnly=false
 cards()
}
function nameOf(i){return {website:presets,course:subjects,shop:stores,arcade:gameSets}[kind][i][['website','arcade'].includes(kind)?0:1]}
function updateShortlist(){
 $('starred').innerHTML=icon('heart')+' Saved ('+fav().size+')'
 $('starred').setAttribute('aria-pressed',heartOnly)
 $('compareBtn').hidden=fav().size<2
 $('headingList').textContent=heartOnly?'Your favourites':query?'Search results':group?'Matching designs':'Explore designs'
 $('found').textContent=$('choices').querySelectorAll('article').length+' designs'
}
function either(i,j){
 const ids=[...fav()]
 $('pair').innerHTML=[i,j].map((n,side)=>`<div><div class="line"><select aria-label="Design ${side+1}" data-side="${side}">${ids.map(id=>`<option value="${id}" ${n===id?'selected':''}>${esc(nameOf(id))}</option>`).join('')}</select><button data-use="${n}">Choose</button></div><iframe title="${esc(nameOf(n))}" sandbox="allow-scripts"></iframe></div>`).join('')
 ;[i,j].forEach((n,x)=>$('pair').querySelectorAll('iframe')[x].srcdoc=frameHTML(example(n)))
 if(!$('compare').open)$('compare').showModal()
}
$('pair').onchange=e=>{
 const ids=Array.from($('pair').querySelectorAll('select'),s=>+s.value)
 if(ids[0]===ids[1])ids[1-Number(e.target.dataset.side)]=[...fav()].find(x=>x!==ids[0])
 either(...ids)
}
$('pair').onclick=e=>{const i=e.target.closest('[data-use]')?.dataset.use;if(i!==undefined){$('compare').close();choose(+i)}}
$('compare').onclose=()=>$('pair').replaceChildren()
function adjacent(offset){
 const choices=Array.from($('choices').querySelectorAll('[data-view]'),b=>+b.dataset.view)
 if(choices.length)showTrial(choices[(choices.indexOf(trialIndex)+offset+choices.length)%choices.length])
}
$('prevTry').onclick=()=>adjacent(-1)
$('nextTry').onclick=()=>adjacent(1)
$('favTry').onclick=()=>{flipHeart(trialIndex);$('favTry').setAttribute('aria-pressed',fav().has(trialIndex))}
document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
async function snapshots(){const a=await disk('get','bc-copies');return Array.isArray(a)?a:[]}
let savingCopy=false
async function archive(q=p){
 if(savingCopy)return false
 savingCopy=true
 try{
 const all=await snapshots()
 if(all[0]&&JSON.stringify(all[0].data)===JSON.stringify(q))return true
 if(all.length>=20)throw Error('Full')
 all.unshift({data:q,time:Date.now()})
 await disk('put','bc-copies',all)
 return true
 }catch{return false}finally{savingCopy=false}
}
async function keep(){
 if(!saved)return
 if(await archive())notify('Copy saved. Find it under My designs.')
 else {saveFile(p,'BC-'+kind+'-'+Date.now());notify('Your copy was downloaded instead.')}
}
async function preserve(){
 if(!saved)return true
 if(await archive())return true
 return confirm('Could not save a copy on this device. Replace the current draft anyway? Choose Cancel to download it first.')
}
async function collection(){
 menu(false);$('stored').textContent='Opening…'
 if(!$('collection').open)$('collection').showModal()
 try{
 const entries=await snapshots()
 $('stored').innerHTML=entries.map(({data:q,time})=>`<article class="snapshot">${scene(q,true)}<div><b>${esc(q.brand||q.title)}</b><p>${titles[q.kind]} · ${new Date(time).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})}</p><div class="wrap"><button data-copy="${time}" class="primary">Open</button><button data-down="${time}">Download</button><button class="danger" data-delete="${time}">Remove</button></div></div></article>`).join('')||'<div class="box">Choose Personalise, then Save a copy. Previous drafts also appear here when you start another design of the same type.</div>'
 }catch{$('stored').textContent='Your browser could not open local storage. You can still download your work.'}
}
$('stored').onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 const a=await snapshots(),d=b.dataset,entry=a.find(x=>x.time===Number(d.copy||d.down||d.delete))
 if(!entry)return
 if(d.down)return saveFile(entry.data,'BC-'+entry.time)
 if(d.delete){if(confirm('Remove this saved copy from this device?')){await disk('put','bc-copies',a.filter(x=>x!==entry));collection()}return}
 if(!(await preserve()))return
 if(kind!==entry.data.kind){
 const other=entry.data.kind,k='bc.studio.v1.'+other
 let old=pendingDrafts.get(k)
 try{const raw=localStorage.getItem(k);if(!old&&raw)old=raw==='disk'?await disk('get',k):JSON.parse(raw)}catch{}
 if(valid(old)&&!await archive(old)&&!confirm('Could not save a copy. Replace the active '+titles[other]+' draft with this copy?'))return
 }
 persist();$('collection').close();kind=entry.data.kind;p=entry.data;reset()
}
$('library').onclick=collection
$('keep').onclick=()=>{menu(false);keep()}
$('keepNow').onclick=keep
const themes=[
 ['Coastal','cinema','#075c62','0',2,'grid'],['Editorial','magazine','#733c43','0',0,'plain'],['Studio','stripe','#342082','1',1,'grid'],['Garden','arch','#215241','0',2,'list'],['Cocoa','postcard','#6f3625','2',1,'plain'],['Orchid','portrait','#792855','0',2,'grid'],['City','bold','#182943','1',0,'list'],['Gallery','center','#282e36','0',0,'plain'],['Clear sky','split','#1b50a0','1',1,'grid'],['Sunset','cover','#a64018','2',2,'list']]
function styled(i){
 const [name,l,color,font,curve,cards]=themes[i],q={...p,color,font,curve,cards}
 layout(q,l);return q
}
function looksMenu(){
 $('looks').innerHTML=themes.map(([label],i)=>`<button data-theme="${i}">${scene(styled(i))}<b>${label}</b></button>`).join('')
 $('palette').showModal()
}
$('looks').onclick=e=>{
 const i=e.target.closest('[data-theme]')?.dataset.theme;if(i===undefined)return
 record();p=styled(+i);$('palette').close();draw();update()
}
$('palette').onclose=()=>$('looks').replaceChildren()
$('styleNow').onclick=looksMenu

function toolsInside(token,scroll){
 const css=document.createElement('style')
 css.textContent='[data-pencil]{outline:1.5px dashed #1065ba;outline-offset:2px;cursor:pointer!important;position:relative;min-height:32px;min-width:36px;padding-right:30px!important;overflow-wrap:anywhere;border-radius:5px;box-shadow:0 0 0 3px #fff9}[data-pencil]:hover,[data-pencil]:focus{outline:3px solid #0063ef;background-color:#70aaf540}[data-pencil]::after{content:"✎";position:absolute;right:0;top:0;z-index:5;background:#114fb4;color:white;font:bold 18px system-ui;line-height:26px;text-align:center;width:26px;height:26px;border-radius:50%;border:2px solid white}[data-pencil="photo"]{position:absolute;inset:auto 14px 14px auto!important;color:white!important;background:#102a43!important;padding:12px!important;z-index:5}[data-pencil="photo"]::after{display:none}main{position:relative}#list article{padding:18px!important}#list article img{pointer-events:none}'
 document.head.append(css)
 const mark=(el,key,index=-1)=>{
 if(!el)return
 el.dataset.pencil=key;el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Edit '+key)
 function change(e){e.preventDefault();e.stopPropagation();parent.postMessage({token,key,index,y:window.scrollY},'*')}
 el.addEventListener('click',change,true)
 el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))change(e)})
 }
 for(const [sel,key] of [['header strong','brand'],['.intro small','tag'],['h1','title'],['.intro p','description'],['#go','button'],['footer b','footer'],['.cert h2','cert'],['.cert h2:nth-of-type(2)','learner'],['.cert h3','title']])mark(document.querySelector(sel),key)
 const main=document.querySelector('main')
 const photo=document.createElement('button');photo.textContent='Change picture';if(main){main.append(photo);mark(photo,'photo')}
 document.querySelectorAll('#list .grid article').forEach((el,i)=>mark(el,'item',i))
 const course=document.body.classList.contains('bc-learning')?document.querySelector('#list article'):document.querySelector('#list form')
 if(course){
 const current=Math.max(0,Number(document.querySelector('#list progress')?.value||1)-1)
 mark(document.querySelector('#list h2'),'item',current)
 mark(document.querySelector('#list article'),'item',current)
 mark(course,'item',current)
 const outline=document.querySelector('details')
 if(outline){
 outline.open=true
 outline.querySelectorAll('li').forEach((row,i)=>{row.style.margin='12px 0';mark(row,'item',i)})
 }
 }
 else mark(document.querySelector('#list h2'),'heading')
 if(scroll)window.addEventListener('load',()=>window.scrollTo(0,scroll))
}
let yKeep=0
function toggleEdits(){
 editing=!editing;yKeep=0
 refreshTool()
}
function refreshTool(){
 $('tapEdit').setAttribute('aria-pressed',editing)
 $('tapEdit').innerHTML=editing?icon('eye')+' Test design':icon('edit')+' Tap to edit'
 $('how').hidden=!editing
 update()
}
$('tapEdit').onclick=toggleEdits
$('stageQuote').onclick=()=>{if(editing){editing=false;refreshTool()}if(document.body.classList.contains('wide'))expand();$('request').click()}
const copyNames={brand:'Name and logo',tag:'Small heading',title:'Headline',description:'Introduction',button:'Main button',footer:'Footer',photo:'Cover picture',heading:'Section heading',cert:'Certificate title',learner:'Sample learner name',item:'Edit details'}
window.addEventListener('message',event=>{
 const v=event.data
 if(!editing||inGallery||event.source!==$('frame').contentWindow||!v||v.token!==activeFrame||!Object.hasOwn(copyNames,v.key)||$('sheet').open)return
 if(v.key==='item'&&(!Number.isInteger(v.index)||!p.items[v.index]||kind==='arcade')){if(kind==='arcade'){editing=false;if(document.body.classList.contains('wide'))expand();go(2);refreshTool()}return}
 yKeep=Number(v.y)||0;editKey=v.key;editIndex=v.key==='item'?v.index:-1;changePhoto=undefined
 $('sheetTitle').textContent=copyNames[v.key]
 $('apply').disabled=false;$('editNote').textContent=''
 const i=editIndex, f=(k,label,t='')=>field(k,label,t,i)
 let html=''
 if(i>=0)html=f('title',kind==='shop'?'Product name':kind==='course'?'Lesson name':'Title')+f('text','Description','area')+(kind==='shop'?f('price','Price in J$','number'):'')
 else if(editKey==='photo')html=''
 else html=f(editKey,copyNames[editKey],editKey==='description'?'area':'')+(editKey==='button'&&kind==='website'?f('url','Open this link (optional)','url'):'')
 if(i>=0&&kind==='course')html+=f('module','Module')+f('question','Quiz question (optional)')+f('options','Answers, one per line','area')+f('correct','Number of the correct answer','number')
 if(i>=0||['brand','photo'].includes(editKey)){
 const logo=editKey==='brand'
 html+=`<label class="upload">${icon('plus')} ${logo?'Choose logo':'Choose a photo'}<input id="uploadNow" type="file" accept="image/*"></label><div id="chosenPic"></div>`
 if(!logo)html+=`<div class="photos">${photos.map((name,n)=>`<button type="button" data-pic="${n}" aria-label="${esc(name)}"><img alt="" src="photos/${n}.webp"></button>`).join('')}</div>`
 }
 $('fields').innerHTML=html
 $('sheet').showModal();$('sheet').scrollTop=0
 const t=$('fields').querySelector('[data-key]');if(t){t.focus();t.select()}
})
$('fields').onclick=e=>{
 const b=e.target.closest('[data-pic]');if(!b)return
 changePhoto=+b.dataset.pic
 $('fields').querySelectorAll('[data-pic]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 $('editNote').textContent=photos[changePhoto]+' selected'
}
$('fields').onchange=async e=>{
 const el=e.target;if(el.id!=='uploadNow'||!el.files.length)return
 $('apply').disabled=true;$('editNote').textContent='Preparing your picture…'
 try{
 const data=await upload(el.files[0],false)
 if(!el.isConnected)return
 changePhoto=data
 $('chosenPic').innerHTML=`<img alt="Selected picture" src="${data}">`
 $('editNote').textContent='Picture ready'
 $('fields').querySelectorAll('[data-pic]').forEach(x=>x.setAttribute('aria-pressed',false))
 }catch{$('editNote').textContent='Could not open this picture. Try a smaller JPEG or PNG.'}
 finally{if(el.isConnected)$('apply').disabled=false}
}
$('smallEdit').onsubmit=e=>{
 e.preventDefault()
 const fields=[...$('fields').querySelectorAll('[data-key]')]
 if(fields.some(el=>['title','brand','price'].includes(el.dataset.key)&&!el.value.trim())){$('editNote').textContent='Please fill in the name or price.';return}
 record()
 const item=editIndex<0?p:p.items[editIndex]
 fields.forEach(el=>item[el.dataset.key]=el.value)
 if(typeof changePhoto==='number'){item.tile=changePhoto;delete item.photo}
 if(typeof changePhoto==='string')item[editKey==='brand'?'logo':'photo']=changePhoto
 $('sheet').close();draw();update()
}
$('sheet').onclose=()=>$('fields').replaceChildren()


let query='',own='',trial=null,trialIndex=-1
function gallery(){
 inGallery=true;editing=false;$('keep').hidden=!saved;menu(false);$('work').hidden=true;$('gallery').hidden=false;$('undo').hidden=$('redo').hidden=true;$('save').hidden=!saved;$('restart').hidden=true
 const name=titles[kind]
 $('gallery').innerHTML=`<div class="switcher">${Object.entries(titles).map(([v,t])=>`<button aria-pressed="${v===kind}" data-kind="${v}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>
 ${saved?`<div class="resume"><span>Continue your design<br><b>${esc(p.brand||p.title)}</b></span><button class="primary" id="resume">Continue →</button></div>`:''}
 <div class="welcome"><div><small>BEGINNING CONCEPTS &nbsp; / &nbsp; DESIGN STUDIO</small><h1>${kind==='website'?'Your business, online.':kind==='course'?'Build an interactive course.':kind==='shop'?'Open your storefront.':'Build your arcade.'}</h1><p>${['website','shop'].includes(kind)?'Request any design as shown or ask us to improve it. We’ll use your branding and can connect your own domain.':kind==='course'?'Try a real learner experience: pre-test, modules, quizzes, progress and a completion certificate. Personalise the lessons and branding.':'Pick a design. Make it yours or ask us to finish it.'}</p><a href="/${samples[kind]}/" target="_blank" rel="noopener">${kind==='arcade'?'Play the games':kind==='course'?'Try HIV &amp; Syphilis 101':'Try a sample '+name} ↗</a>${['website','shop'].includes(kind)?'<button class="domainLink" data-guide>Check domain names & prices →</button>':''}</div><div class="personal"><label for="own">Try your name on every design</label><input id="own" value="${esc(own)}" placeholder="${kind==='course'?'Enter your school or organisation':'Enter a business name'}" maxlength="120"></div></div>
 <div class="shelf"><div class="search">${icon('search')}<input type="search" id="find" aria-label="Find a design" placeholder="${kind==='website'?'Search bakery, taxi, hotel…':'Search '+name+' designs'}" value="${esc(query)}"></div><button id="starred"></button><button id="compareBtn" class="primary">Compare</button><button id="mine">${icon('folder')} My designs</button></div>
  <div id="filters" class="wrap filters"></div><div class="line catalogue"><h2 id="headingList"></h2><small id="found"></small></div><div class="cards" id="choices"></div><div id="lastRef"></div>`
 cards()
 try{const ref=localStorage.getItem(key()+'.receipt');if(/^BC-[A-Z]{3}-[A-F0-9]{12}$/.test(ref))$('lastRef').textContent='Last confirmed request on this device · '+ref}catch{}
}
function example(i){
 const q=make(i)
 if(own.trim())q.brand=own.trim()
 return q
}
function cards(){
 const groups=[['All',[]],['Food & shops',[1,11,13,14,21,27,28,29,30,34,36,37]],['Services',[2,3,5,8,10,12,19,20,22,24,31,35,38,39]],['Travel & events',[0,4,9,15,16,17,25,26,32]],['Community',[6,7,18,23,33]]]
 const choices={website:presets,course:subjects,shop:stores,arcade:gameSets}[kind]
 $('filters').innerHTML=kind==='website'?groups.map(([label],i)=>`<button data-group="${i}" aria-pressed="${i===group}">${label}</button>`).join(''):''
 const hints={0:'excursion tourism',1:'pastry cakes cupcakes',2:'salon nails hair',3:'doctor clinic healthcare',4:'real estate rental',5:'business professional',6:'nonprofit',7:'school',8:'photographer',10:'builder contractor',11:'food jerk',12:'gym trainer',13:'shop bags',16:'airbnb rental villa',20:'gardener',24:'hair salon barber',25:'taxi bus transport driver cab',26:'travel accommodation',28:'flowers',30:'clothes boutique',31:'car mechanic garage',32:'band artist musician',33:'worship ministry pastor',35:'massage',37:'jewelry',38:'electrician',39:'accountant finance'}
 $('choices').innerHTML=choices.map((a,i)=>{
 if(heartOnly&&!fav().has(i))return ''
 if(group&&!groups[group][1].includes(i))return ''
 if(query&&!(a.join(' ')+' '+(kind==='website'?hints[i]||'':'')).toLowerCase().includes(query.toLowerCase().trim()))return ''
 const q=example(i),label=kind==='arcade'||kind==='website'?a[0]:a[1]
 return `<article class="design"><button class="love" aria-label="Favourite ${esc(label)}" data-fav="${i}" aria-pressed="${fav().has(i)}">${icon('heart')}</button><button class="template" data-view="${i}" aria-label="Preview ${esc(label)}">${scene(q)}<div class="cardfoot ${kind==='course'?'course-cardfoot':''}"><span>${esc(label)}${kind==='course'?`<small>${esc(q.brand)} · Self-paced</small>`:''}</span><b>${icon('eye')} Preview</b></div></button><div class="cardActions"><button class="custom" data-start="${i}">${icon('edit')} Personalise</button>${q.title&&['website','shop','course'].includes(kind)?`<button class="primary" data-order="${i}">Request ${kind==='website'?'site':kind==='course'?'course':'store'}</button>`:''}</div></article>`
 }).join('')||'<div class="box"><h3>No matching designs yet</h3><p>You can change the pictures and wording on any design.</p><button id="resetSearch">Show all designs</button></div>'
 updateShortlist()
}
$('gallery').oninput=e=>{
 if(e.target.id==='find'){heartOnly=false;query=e.target.value;group=0;cards()}
 if(e.target.id==='own'){own=e.target.value;cards()}
}
function frameHTML(q){
 const data=JSON.stringify(q).replaceAll('<','\\u003c')
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body><script>(${render.toString()})(${data});${editing?`(${toolsInside.toString()})(${activeFrame},${Number(yKeep)||0})`:''}<\/script>`
}
function showTrial(i){
 trialIndex=i;trial=example(i)
 $('prevTry').hidden=$('nextTry').hidden=$('choices').querySelectorAll('[data-view]').length<2
 $('favTry').innerHTML=icon('heart');$('favTry').setAttribute('aria-pressed',fav().has(i))
 $('sampleFrame').srcdoc=frameHTML(trial)
 $('sampleTitle').textContent=trial.brand||'Blank canvas'
 $('siteOffer').hidden=!['website','shop'].includes(kind)||!trial.title
 $('useAsIs').textContent=kind==='website'?'Request site':kind==='shop'?'Request store':'Get a quote'
 $('useAsIs').hidden=!trial.title
 if(!$('sample').open)$('sample').showModal()
}
async function choose(i){
 if(saved&&!(await preserve()))return
 if(saved)record()
 p=example(i);saved=true;$('sample').close();go(0)
}
$('cancelSample').onclick=()=>$('sample').close()
$('editSample').onclick=()=>choose(trialIndex)
$('useAsIs').onclick=()=>ask(trial,true)
$('gallery').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(b.id==='mine')return collection()
 if(d.fav!==undefined){flipHeart(+d.fav);return}
 if(b.id==='compareBtn')return either(...[...fav()].slice(0,2))
 if(b.id==='starred'){
 if(!fav().size){notify('Tap the heart on a design to save it here.');return}
 query='';$('find').value='';group=0;heartOnly=!heartOnly;cards();return}
 if(d.kind){if(d.kind!==kind){persist();kind=d.kind;loadDraft();window.scrollTo(0,0)}return}
 if(d.order!==undefined)return ask(example(+d.order),true)
 if(d.view!==undefined)return showTrial(+d.view)
 if(d.start!==undefined)return choose(+d.start)
 if(d.group!==undefined||b.id==='resetSearch'){heartOnly=false;group=+d.group||0;query='';$('find').value='';cards();return}
 if(b.id==='resume')go(0)
}

const pendingDrafts=new Map()
let vault
function disk(action,k,value){
 if(!vault)vault=new Promise((resolve,reject)=>{
 const req=indexedDB.open('bc-designer',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('drafts')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
 req.onblocked=()=>reject(Error('Busy'))
 })
 return vault.then(db=>new Promise((resolve,reject)=>{
 const tx=db.transaction('drafts',action==='get'?'readonly':'readwrite'),store=tx.objectStore('drafts')
 const op=action==='get'?store.get(k):store.put(value,k)
 tx.oncomplete=()=>resolve(op.result)
 tx.onabort=tx.onerror=()=>reject(tx.error)
 }))
}
function persist(){
 if(!saved)return
 const k=key(),current=p
 try{
 const raw=JSON.stringify(p)
 if(raw.length>1800000)throw Error('Large draft')
 localStorage.setItem(k,raw);pendingDrafts.delete(k)
 $('status').textContent='Saved on device'
 }catch{
 if(pendingDrafts.get(k)===p)return
 pendingDrafts.set(k,p);$('status').textContent='Saving…'
 disk('put',k,p).then(()=>{
 if(pendingDrafts.get(k)!==current)return
 try{localStorage.setItem(k,'disk')}catch{throw Error('Could not mark draft')}
 if(p===current)$('status').textContent='Saved on device'
 }).catch(()=>{if(p===current)$('status').textContent='Use Menu → Download to save'})
 }
}
async function loadDraft(){
 query='';heartOnly=false;clearTimeout(timer)
 const k=key()
 p=fresh(kind);saved=false;group=0
 let q=pendingDrafts.get(k)
 if(!q){
 let raw
 try{raw=localStorage.getItem(k)}catch{}
 if(raw&&raw!=='disk'){try{q=JSON.parse(raw)}catch{}}
 else if(raw==='disk'){try{q=await disk('get',k)}catch{notify('Could not reopen the large draft on this device.')}}
 }
 if(k!==key())return
 if(valid(q)&&q.kind===kind){saved=!!q.design||JSON.stringify(q)!==JSON.stringify(p);p=q}
 reset(false)
}

function reset(edit=true){
 menu(false);historyBack=[];future=[];tab=0;last='';$('kind').value=kind;$('demo').href='/'+samples[kind]+'/';$('demo').target='_blank'
 history.replaceState(null,'','?v=7&type='+kind)
 editing=false;heartOnly=false;if(edit){saved=true;go(0)}else gallery()
}
function steps(){return ['Name','Look',{shop:'Products',course:'Lessons',arcade:'Games',website:'Sections'}[kind],...(kind==='course'?['Reading library','Certificate']:[]),'Review']}
function go(i){
 menu(false);inGallery=false;tab=i;selected=0;$('work').hidden=false;$('gallery').hidden=true
 for(const id of ['save','undo','redo','restart'])$(id).hidden=false
 draw();update();window.scrollTo(0,0)
}
$('restart').onclick=()=>{persist();gallery();window.scrollTo(0,0)}
$('back').onclick=()=>tab?go(tab-1):$('restart').click()
$('next').onclick=()=>{if(tab===steps().length-1)return $('request').click()
 if(tab===0)for(const k of ['brand','title'])if(!String(p[k]||'').trim()){notify('Please fill in the highlighted box first.');$('controls').querySelector('[data-key='+k+']').focus();return}
 if(!checkStep())return; if(tab===2&&!p.items.length){notify('Please add at least one item first.');return}
 go(tab+1)}
$('jump').onclick=e=>{const n=e.target.dataset.step;if(n!==undefined&&(+n<=tab||checkStep()))go(+n)}
function expand(){const wide=document.body.classList.toggle('wide');$('expand').textContent=wide?'Done':'Expand ↗';editing=false;refreshTool()}
$('expand').onclick=$('preview').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);if(document.body.classList.contains('wide'))expand()}})

function record(id=''){
 if(!id||last!==id||Date.now()-lastTime>750){historyBack.push(p);if(historyBack.length>24)historyBack.shift()}
 last=id;lastTime=Date.now();future=[]
 p={...p,items:p.items.map(x=>({...x})),...(p.library?{library:p.library.map(x=>({...x}))}:{})}
}
function move(a,b){if(!a.length)return;b.push(p);p=a.pop();last='';draw();update()}
$('undo').onclick=()=>move(historyBack,future)
$('redo').onclick=()=>move(future,historyBack)
function update(){
 mini();revision++;activeFrame=revision
 $('how').hidden=!editing
 $('tapEdit').setAttribute('aria-pressed',editing)
 $('tapEdit').textContent=editing?'Test design':'Tap to edit'
 $('keep').hidden=!saved
 $('keepNow').innerHTML=icon('folder')+' Save a copy';$('undo').disabled=!historyBack.length;$('redo').disabled=!future.length
 clearTimeout(timer);timer=setTimeout(persist,350)
 const data=JSON.stringify({...p,startLesson:kind==='course'?selected:0,editingCourse:kind==='course'&&editing&&tab===2,showLibrary:kind==='course'&&tab===3,showCert:kind==='course'&&tab===4}).replaceAll('<','\\u003c')
 $('frame').srcdoc=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body><script>(${render.toString()})(${data});${editing?`(${toolsInside.toString()})(${activeFrame},${Number(yKeep)||0})`:''}<\/script>`
}
window.addEventListener('pagehide',persist)
$('kind').onchange=e=>{persist();kind=e.target.value;loadDraft()}
$('size').onchange=e=>$('frame').style.maxWidth=e.target.value
function field(k,label,type='',i=-1){
 let value=(i<0?p:p.items[i])[k]??'',data=`data-key="${k}" data-i="${i}"`
 let html=Array.isArray(type)?`<select ${data}>${type.map(([v,t])=>`<option value="${esc(v)}" ${v==value?'selected':''}>${esc(t)}</option>`).join('')}</select>`:
 type==='area'?`<textarea rows="4" maxlength="15000" ${data}>${esc(value)}</textarea>`:
 type==='image'||type==='pdf'?`<input type="file" accept="${type==='pdf'?'application/pdf':'image/*'}" ${data}>${value?`<button data-clear="${k}" data-i="${i}">Remove upload</button>`:''}`:
 `<input ${data} type="${type||'text'}" maxlength="200" min="${k==='tries'||k==='correct'?1:0}" ${k==='pass'?'max="100"':''} value="${esc(value)}">`
 return `<label>${label}${html}</label>`
}
function pick(k,label,i=-1){
 const q=i<0?p:p.items[i],v=q[k],image=photo({photo:v})
 return `<label class="upload">${image?`<img alt="" src="${image}">`:'＋ '}${v?'Change': 'Add'} ${label}<input type="file" data-key="${k}" data-i="${i}" accept="${k==='pdf'?'application/pdf':'image/*'}"></label>${v?`<button data-clear="${k}" data-i="${i}">Remove ${label}</button>`:''}`
}
function buttons(k,values){
 return `<div class="wrap">${values.map(([v,t])=>`<button data-choice="${k}" data-value="${v}" aria-pressed="${p[k]==v}">${t}</button>`).join('')}</div>`
}
function box(label,inside){return `<details><summary>${label}</summary>${inside}</details>`}
function draw(){
 $('jump').innerHTML=steps().map((t,i)=>`<button data-step="${i}" aria-pressed="${i===tab}">${t}</button>`).join('')
 const course=kind==='course',shop=kind==='shop',arc=kind==='arcade',unit=course?'lesson':shop?'product':'section'
 const names=steps()
 $('progress').style.width=(tab+1)*100/names.length+'%'
 $('step').textContent=`Step ${tab+1} of ${names.length} · ${names[tab]}`
 $('next').textContent=tab===names.length-1?'Get a quote':'Next →'
 let h=''
 if(tab===0){
 h=`<h2>Make it yours</h2><p>Replace the example words or keep them for now. Add your photos below.</p><div id="mini"></div>`+field('brand',course?'Who is teaching this course?':'What is your business called?')+field('title',course?'What is the course called?':'What should visitors see first?')+field('description',course?'What will people learn?':'Introduce yourself in a few words','area')+pick('logo','your logo')+pick('photo','a cover photo')+box('More things you can change',field('tag','Small heading')+field('button','Words on the button')+(kind==='website'?field('url','Link for your button (https://)','url'):'')+field('announcement','Announcement at the top')+field('footer','Message at the bottom')+(!course?field('publicEmail','Public email address','email')+field('whatsapp','WhatsApp with country code, e.g. 18765550123','tel')+(kind==='website'?field('buttonMode','When visitors tap the main button',[['normal','Show services or open my link'],['whatsapp','Open WhatsApp']]):''):''))
 }else if(tab===1){
 h=`<h2>Choose your look</h2><p>Try different colours and layouts. Your words and photos stay in place.</p><div id="mini"></div><h3>Main colour</h3><div class="wrap palette">${palette.map((v,j)=>`<button aria-label="${['Navy','Blue','Green','Purple','Berry','Rust','Black','Gold'][j]}" data-choice="color" data-value="${v}" aria-pressed="${p.color===v}" style="--t:${v}"></button>`).join('')}</div>`+box('Mix your own colour',field('color','Choose a colour','color'))+`<h3>Layout</h3><div class="styles">${Object.entries(styles).map(([l,t])=>{const sample={...p,brand:'',title:'Your story',photo:'',tile:course?null:p.tile??0};layout(sample,l);return `<button data-choice="layout" data-value="${l}" aria-pressed="${chosen(p)===l}">${scene(sample)}${t}</button>`}).join('')}</div>`+box('Choose another picture',`<div class="photos">${Array.from({length:32},(_,i)=>`<button aria-label="${photos[i]}" data-choice="tile" data-value="${i}"><img alt="" src="photos/${i}.webp"></button>`).join('')}</div>`+pick('photo','your own photo'))+box('Lettering, buttons and photos','<p>Lettering</p>'+buttons('font',[[0,'Classic'],[1,'Modern'],[2,'Friendly']])+'<p>Headline size</p>'+buttons('scale',[[0,'Small'],[1,'Medium'],[2,'Large']])+'<p>Button shape</p>'+buttons('curve',[[0,'Square'],[1,'Soft'],[2,'Round']])+'<p>Focus of the picture</p>'+buttons('crop',[['top','Top'],['center','Middle'],['bottom','Bottom']])+(!course?'<p>How to display your content</p>'+buttons('cards',[['grid','Cards'],['plain','Simple'],['list','List']]):''))
 }else if(tab===2&&arc){
 h=`<h2>Pick your games</h2><p>Tick the games you want. Your preview is a list of choices for our team.</p><a href="/arcade/" target="_blank">Try the games ↗</a><div class="wrap"><button id="all">Select all</button><button id="none">Clear selection</button></div>`+games.map((t,i)=>`<label class="check"><input type="checkbox" data-game="${i}" ${p.items.some(x=>x.title===t)?'checked':''}>${t}</label>`).join('')
 }else if(tab===2){
 h=`<h2>${course?'Plan your lessons':shop?'What do you sell?':'What do you offer?'}</h2><p>Tap a ${unit} to change it. Add more below, or keep the examples for now.</p>`
 if(kind==='website')h+=buttons('pages',[['together','One page'],['separate','Separate views']])
 h+=p.items.map((r,i)=>{
 const f=(k,t,y)=>field(k,t,y,i),ans=String(r.options||'').split('\n')
 const quiz=course?`<details ${r.question?'open':''}><summary>Quiz question (optional)</summary>${f('question','Ask a question')}<p>Tick the correct answer.</p>${Array.from({length:Math.max(2,ans.length)},(_,j)=>`<div class="line"><input type="radio" aria-label="Mark answer ${j+1} correct" name="right${i}" data-key="correct" data-i="${i}" value="${j+1}" ${r.correct==j+1?'checked':''}><input style="width:90%" aria-label="Answer ${j+1}" placeholder="Answer ${j+1}" value="${esc(ans[j])}" data-answer="${j}" data-i="${i}"></div>`).join('')}<div class="wrap"><button data-op="answer" data-i="${i}">+ Answer</button><button data-op="true" data-i="${i}">True / False</button><button data-op="clearQuiz" data-i="${i}">Clear quiz</button></div></details>`:''
 return `<details data-row="${i}" class="rowedit" ${selected===i?'open':''}><summary>${i+1}. ${esc(r.title||'New '+unit)}</summary>${kind==='website'?f('type','What is this section for?', [['text','Service or information'],['faq','Frequently asked question'],['quote','Customer review']]):''}${f('title',shop?'Product name':course?'Lesson name':r.type==='faq'?'Question':r.type==='quote'?'Customer name':'Section name')}${shop?f('price','Price in Jamaican dollars','number'):''}${f('text',course?'What should the learner read?':r.type==='faq'?'Answer':r.type==='quote'?'What did they say?':'Description','area')}${pick('photo','a picture',i)}${Number.isInteger(r.tile)&&!r.photo?`<button class="removeStock" data-op="stock" data-i="${i}">Remove sample picture</button>`:''}${kind==='website'?box('Add a price or link',f('amount','Price or short note')+f('action','Link text')+f('link','Web address (https://)','url')):''}${quiz}${box('More options',f('module',course?'Module name':shop?'Category':'Small heading')+f('video','Video link (https://)','url')+(course?pick('pdf','a lesson PDF',i)+f('readingId','Assigned library document',[['','None'],...(p.library||[]).map(d=>[d.id,d.title])])+f('readingPages','Assigned pages (e.g. 25–32)'):'')+`<div class="wrap"><button data-op="up" data-i="${i}" ${i?'':'disabled'}>↑ Up</button><button data-op="down" data-i="${i}" ${i===p.items.length-1?'disabled':''}>↓ Down</button><button data-op="copy" data-i="${i}">Duplicate</button></div>`)}<button class="danger" data-op="delete" data-i="${i}">Remove ${unit}</button></details>`
 }).join('')+`<button id="add">＋ Add a ${unit}</button>`
 h+=course?box('Quiz settings',field('pass','Pass mark (%)','number')+field('tries','How many attempts?','number')):field('heading','Heading above the '+unit+'s')
 if(shop)h+=field('delivery','How will customers get their items?')+field('payment','How can customers pay?')
 }else if(course&&tab===3){
 h='<h2>Reading library</h2><p>Upload your main manual, required references and supplementary reading. These are separate from lessons. Each PDF can be viewed, searched, listened to and downloaded in the course reader.</p><label class="upload">＋ Add PDF manual (up to 25 MB each)<input id="libraryUpload" type="file" accept="application/pdf" multiple></label><p>Up to 40 MB of PDF files per draft. Larger collections can be hosted during project handover. Save a copy of your design before leaving this device.</p>'+ (p.library||[]).map((r,i)=>`<div class="box"><strong>${esc(r.filename||r.title)}</strong><label>Display title<input data-lib="${i}" data-lib-key="title" value="${esc(r.title)}" maxlength="160"></label><label>Reading type<select data-lib="${i}" data-lib-key="kind">${['Main manual','Required reading','Supplementary reading'].map(k=>`<option ${k===r.kind?'selected':''}>${k}</option>`).join('')}</select></label><label>Reading pages (optional)<input data-lib="${i}" data-lib-key="pages" value="${esc(r.pages||'')}" placeholder="e.g. 25–32"></label><label>Instructions<textarea data-lib="${i}" data-lib-key="note" rows="2" maxlength="1500">${esc(r.note||'')}</textarea></label><button data-remove-lib="${i}">Remove PDF</button></div>`).join('')+'<p>Open the learner preview to try the reading library.</p>'
 }else if(course&&tab===4){
 h='<h2>Design a certificate</h2><p>Choose a style and add your details. Tap Preview to see the full sample.</p><div id="mini"></div>'+buttons('border',[['classic','Classic'],['modern','Modern'],['seal','Gold'],['night','Midnight'],['ribbon','Ribbon']])+`<div class="box"><h3>Certificate logo</h3><p>${p.certificateLogo?'Your certificate-specific logo is selected.':p.logo?'Currently using your course organisation logo.':'Currently using the Beginning Concepts logo.'} Upload a different logo here if required. Removing it restores the default.</p>${pick('certificateLogo','company / organisation logo')}</div>`+field('cert','Certificate title')+field('wording','Words above the name')+field('learner','Sample learner name')+field('signer','Who signs it?')+pick('signature','a sample signature')
 }else{
 h=`<h2>Ready for a quote?</h2><p>Check your design and tell us what else you need. You can ask for changes later.</p><div class="box"><strong>${esc(p.brand)}</strong><p>${esc(p.title)}</p><button id="review">Preview my ${titles[kind]} ↗</button></div><h3>Optional extras</h3><p>We’ll price these separately before development.</p>`+options[kind].map((t,i)=>`<label class="check"><input type="checkbox" data-feature="${i}" ${p.features.includes(t)?'checked':''}>${t}</label>`).join('')+'<h3>Change something?</h3><div class="wrap">'+names.slice(0,-1).map((t,i)=>`<button data-jump="${i}">${t}</button>`).join('')+'</div><p>Get a quote to send your design to Beginning Concepts. No payment is required.</p>'
 }
 $('controls').innerHTML=(tab===0?'<button id="direct">'+icon('edit')+' Edit on the design</button>':'')+(tab===1?'<button id="chooseStyle">'+icon('paint')+' Try a complete style</button>':'')+h
}

function pdfBytes(q){return [...(q.library||[]),...(q.items||[])].reduce((sum,r)=>sum+Math.floor(String(r.pdf||'').length*.75),0)}
async function upload(file,pdf){
 if(file.size>(pdf?25000000:15000000))throw Error('Choose an image under 15 MB or PDF under 25 MB.')
 if(pdf){if(await file.slice(0,5).text()!=='%PDF-')throw Error('Choose a PDF.');return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(new Blob([file],{type:'application/pdf'}))})}
 const b=await createImageBitmap(file),scale=Math.min(1,1280/Math.max(b.width,b.height)),c=document.createElement('canvas')
 c.width=Math.max(1,b.width*scale);c.height=Math.max(1,b.height*scale);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
 return c.toDataURL(file.type==='image/png'&&(file.size<750000||!pdf&&file.size<1500000)?'image/png':'image/jpeg',.8)
}
$('controls').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset,i=+d.i
 if(d.removeLib!==undefined){record();const removed=p.library.splice(+d.removeLib,1)[0];p.items.forEach(r=>{if(r.readingId===removed.id){delete r.readingId;delete r.readingPages}});draw();update();return}
 if(b.id==='direct'){if(!document.body.classList.contains('wide'))expand();toggleEdits();return}
 if(b.id==='chooseStyle')return looksMenu()
 if(b.id==='review')return expand()
 if(d.jump!==undefined)return go(+d.jump)
 if(d.choice){
 record();p.design=2
 if(d.choice==='layout')layout(p,d.value)
 else if(d.choice==='tile'){p.tile=+d.value;delete p.photo;notify('Picture selected. Tap Undo to restore the last one.')}
 else p[d.choice]=d.value
 b.parentNode.querySelectorAll('button[data-choice]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 if(['tile','color','layout'].includes(d.choice))draw()
 update();return
 }
 if(d.clear){record();delete (i<0?p:p.items[i])[d.clear];if(i>=0)selected=i}
 else if(b.id==='all'||b.id==='none'){record();p.items=b.id==='all'?games.map((title,i)=>({title,text:gameNotes[i]})):[]}
 else if(d.op||b.id==='add'){
 if((b.id==='add'||d.op==='copy')&&p.items.length>=100)return notify('You have reached 100 items.')
 record();selected=i
 const r=p.items[i]
 if(d.op==='stock'){delete r.tile}
 else if(b.id==='add'){p.items.push({title:'',text:'',correct:1,price:0});selected=p.items.length-1}
 else if(d.op==='delete'){p.items.splice(i,1);selected=-1;notify('Removed. Tap Undo to bring it back.')}
 else if(d.op==='copy'){selected=i+1;p.items.splice(selected,0,{...r})}
 else if(d.op==='answer'){r.options=(r.options||'\n')+'\n'}
 else if(d.op==='true'){r.options='True\nFalse';r.correct=1}
 else if(d.op==='clearQuiz'){r.question='';r.options='';r.correct=1}
 else {selected=i+(d.op==='up'?-1:1);p.items.splice(selected,0,...p.items.splice(i,1))}
 }else return
 draw();update()
 const row=$('controls').querySelector('[data-row="'+selected+'"]')
 if(row){if(['answer','true'].includes(d.op))row.querySelector('details').open=true;else row.scrollIntoView({block:'start'})}
}
$('controls').oninput=async e=>{
 const t=e.target,d=t.dataset,i=+d.i
 if(t.id==='libraryUpload'){const files=[...t.files];if(!files.length)return;const target=p;const prepared=[];let size=pdfBytes(p);$('next').disabled=true;try{for(const file of files){if(size+file.size>40000000)throw Error('PDF collection exceeds 40 MB. Use a smaller file or arrange large-document hosting with us.');const pdf=await upload(file,true);prepared.push({id:crypto.randomUUID(),title:file.name.replace(/\.pdf$/i,''),filename:file.name,kind:(p.library||[]).length+prepared.length===0?'Main manual':'Supplementary reading',pdf});size+=file.size}if(p!==target||!t.isConnected)throw Error('Draft changed; select the files again.');record();p.library=[...(p.library||[]),...prepared];draw();notify('Reading materials added');}catch(err){notify(err.message||'Could not add PDFs');return}finally{$('next').disabled=false}}
 else if(d.lib!==undefined){record('library'+d.lib+d.libKey);p.library[+d.lib][d.libKey]=t.value}
 else if(d.feature!==undefined){record();const v=options[kind][+d.feature];p.features=t.checked?[...p.features,v]:p.features.filter(x=>x!==v)}
 else if(d.game!==undefined){record();const title=games[+d.game];p.items=t.checked?[...p.items,{title,text:gameNotes[+d.game]}]:p.items.filter(x=>x.title!==title)}
 else if(d.answer!==undefined){record(i+'answer'+d.answer);const a=String(p.items[i].options||'').split('\n');a[+d.answer]=t.value;p.items[i].options=a.join('\n')}
 else if(d.key){
 let v=t.value
 if(t.type==='file'){
 if(!t.files[0])return
 const rev=revision
 $('next').disabled=true;notify('Preparing file…')
 try{if(d.key==='pdf'&&pdfBytes(p)-Math.floor(String(p.items[i]?.pdf||'').length*0.75)+t.files[0].size>40000000)throw Error('PDF collection exceeds 40 MB.');v=await upload(t.files[0],d.key==='pdf');if(rev!==revision||!t.isConnected)throw Error('The draft changed. Select your file again.')}catch(err){notify(err.message||'Could not open file');return}finally{$('next').disabled=false}
 }
 record(i+d.key);(i<0?p:p.items[i])[d.key]=v
 if(d.key==='type'){selected=i;draw()}
 if(i>=0&&d.key==='title')t.closest('[data-row]').querySelector('summary').textContent=(i+1)+'. '+v
 if(t.type==='file'){if(i>=0)selected=i;draw();if(d.key==='pdf')$('controls').querySelector('[data-row="'+i+'"] details:last-of-type').open=true;notify('File added')}
 }else return
 update()
}
function mini(){
 if(!$('mini'))return
 $('mini').innerHTML=kind==='course'&&tab===4?`<div class="award ${['modern','seal','night','ribbon'].includes(p.border)?p.border:''}" style="--t:${safe(p.color)}"><img src="${photo({photo:p.certificateLogo||p.logo})||'/assets/bc-app-icon.svg'}" alt="Certificate logo" style="display:block;width:62px;height:62px;object-fit:contain;margin:0 auto 8px"><small>${esc(p.brand)}</small><h3>${esc(p.cert)}</h3>${esc(p.wording)}<strong>${esc(p.learner)}</strong>${esc(p.title)}</div>`:scene(p,true)
}

function checkStep(){
 if(tab!==2)return true
 if(!p.items.length){notify('Choose or add at least one item.');return false}
 function focus(i,key,msg){
 selected=i;draw()
 const f=$('controls').querySelector('[data-row="'+i+'"] [data-key="'+key+'"]')||$('controls').querySelector('[data-key="'+key+'"]')
 if(f){for(let a=f.parentElement;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;f.focus();f.scrollIntoView({block:'center'})}
 notify(msg);return false
 }
 if(kind==='course'&&(!p.pass||+p.pass<0||+p.pass>100))return focus(-1,'pass','Choose a pass mark between 0 and 100.')
 if(kind==='course'&&(!Number.isInteger(+p.tries)||+p.tries<1))return focus(-1,'tries','Allow at least one attempt.')
 for(const [i,r] of p.items.entries()){
 if(!String(r.title||'').trim())return focus(i,'title','Give this item a name, or remove it.')
 if(kind==='shop'&&(r.price===''||!Number.isFinite(+r.price)||+r.price<0))return focus(i,'price','Enter a price of zero or more.')
 if(kind==='course'&&r.question){
 const a=String(r.options||'').split('\n')
 if(a.length<2||a.some(x=>!x.trim())||!Number.isInteger(+r.correct)||+r.correct<1||+r.correct>a.length)return focus(i,'question','Fill in every answer and tick the right one, or clear this quiz.')
 }
 }
 return true
}
$('controls').addEventListener('focusin',e=>{
 const t=e.target
 if(!t.matches('input[type=text],textarea')||t.dataset.touched)return
 t.dataset.touched='yes'
 if(t.value&&[...presets.flat(),...subjects.flat(),...stores.flat(),...gameSets.map(x=>x[0]),'Beginning Concepts','Island Learning','Your brand','Your own arcade'].includes(t.value))requestAnimationFrame(()=>{if(document.activeElement===t)t.select()})
})
$('controls').addEventListener('click',e=>{
 if(tab!==0||!e.target.closest('#mini'))return
 const name=e.target.closest('small')?'brand':'title'
 $('controls').querySelector('[data-key="'+name+'"]').focus()
})
function detailsFor(n,j){
 const lines=[
 [],
 ['Choose your size and favourite flavour for birthdays and celebrations.','Ask about today’s freshly baked treats.','Tell us your date, serving count and design ideas.'],
 ['Choose a hair or skincare service for your next visit.','Get to know the people who will look after you.','Tell us which day works best for you.'],
 ['Ask about appointments and the services our team provides.','Contact reception to check our hours before visiting.','Ask for directions or nearby landmarks.'],
 ['Explore homes and lots ready for viewing.','Tell us your preferred area and monthly budget.','Arrange a viewing with a member of our team.'],
 ['Set priorities for the next quarter.','Simplify how your team handles daily work.','Meet the advisers who will work with you.'],
 ['We bring neighbours together to support families.','Share your time and skills with a local project.','Talk to our team about ways to help.'],
 ['Ask about enrolment and upcoming visits.','Find the right programme for your goals.','Explore clubs, activities and community days.'],
 ['Personal and professional portraits on location.','Photography from the ceremony to the last dance.','Share your date and location to check availability.'],
 ['See how we arrange the garden for different group sizes.','Plan the details around your guest list.','Send your preferred date to check availability.'],
 ['Explore recent building and renovation projects.','Plan a new build, extension or renovation.','Share your location and project size.'],
 ['Try our jerk chicken with rice and peas.','Send your party size and preferred time.','Choose a menu for your next celebration.'],
 ['Join a small group session at your pace.','Book one-to-one time with a trainer.','Choose between a day pass and a monthly plan.'],
 ['Discover the latest additions to our shop.','Browse everyday bags and occasion pieces.','Ask for directions and opening hours.'],
 ['Discover your next everyday scent.','Learn about the places that inspire our fragrances.','Find a shop carrying our collection.'],
 ['Explore our arcade and group challenges.','Choose a party package for your group.','Contact us to plan your next visit.'],
 ['Choose a space for two or bring the family.','Discover beaches and places to eat nearby.','Send your dates and number of guests.'],
 ['Start with a date, guest list and budget.','Select a colour palette and seasonal blooms.','Tell us how you imagine your day.'],
 ['Choose the topics you want to practise.','Meet a tutor who fits your learning style.','Arrange a weekly session.'],
 ['Set a goal for your first coaching session.','Bring your team to a practical group session.','Ask about dates and fees.'],
 ['Plan a welcoming green space.','Arrange regular garden care.','Tell us about your yard and what you want to grow.'],
 ['Pick a favourite from our daily specials.','Order lunch for the whole team.','Check delivery times for your area.'],
 ['See selected campaigns and stories.','From the first idea to the final edit.','Share your idea, budget and date.'],
 ['See where your support makes a difference.','Join a community event near you.','Ask how to contribute supplies.']]
 return lines[n]?.[j]||''
}


function saveFile(obj,name){
 const link=document.createElement('a');link.download=name+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('save').onclick=()=>saveFile(p,'BC-'+kind+'-'+Date.now())
$('openFile').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 try{
 if(f.size>24000000)throw Error()
 const q=JSON.parse(await f.text());if(!valid(q))throw Error()
 if(kind===q.kind){if(!(await preserve()))return}else if(!confirm('Open this saved '+q.kind+' design in place of its current draft?'))return
 persist();kind=q.kind;for(const k of ['contact','phone','email','notes','ref','showCert'])delete q[k]
 p=q;reset()
 }catch{alert('Choose a valid Beginning Concepts project JSON file under 24 MB.')}
}
let project=null,quick=false,lastBody='',lastToken='',confirmed=''
const form=$('form')
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-guide]'))return
 $('domainGuide').showModal();$('domainGuide').scrollTop=0
})
$('domainPlan').onchange=()=>{$('addressRow').hidden=!['1','2','3'].includes(String($('domainPlan').selectedIndex))}
$('designPlan').onchange=()=>{$('improveRow').hidden=$('designPlan').selectedIndex!==1}
let classicRequest=null

function ask(q,asIs=false){
 project=q;quick=asIs
 $('dtitle').textContent=q.kind==='website'?'Request this website':q.kind==='shop'?'Request this store':'Request a quote'
 $('sitePlan').hidden=!['website','shop','course'].includes(q.kind)
 $('domainPlan').onchange();$('designPlan').onchange()
 $('quickNote').textContent=q===classicRequest?'We’ll use the sample website as your starting point. Your demo photos stay on your device. You can send them later.':'We’ll use this example as a starting point. You can supply your own words and photos later.'
 form.hidden=false;$('close').textContent='Close';$('result').replaceChildren();$('message').textContent=''
 $('price').textContent=q.brand+' · '+titles[q.kind]+(q.kind==='website'?' · Basic one-page design from J$10,000. Domain fees, hosting and extra features are separate.':'')+(q.features.length?' · '+q.features.join(', '):'')
 $('quickNote').hidden=!asIs
 $('dialog').showModal();$('dialog').scrollTop=0
}
$('request').onclick=()=>{
 if(!String(p.brand||'').trim()||!String(p.title||'').trim()){go(0);notify('Add a name and headline first.');return}
 if(!p.items.length){go(2);notify('Choose at least one item.');return}
 const prev=tab;tab=2
 if(!checkStep()){go(2);checkStep();return}
 tab=prev;ask(p)
}
$('close').onclick=()=>$('dialog').close()
$('dialog').oncancel=e=>{if($('send').disabled)e.preventDefault()}
function receipt(ref,q){
 $('dtitle').textContent='Request saved ✓';$('close').textContent='Done'
 form.hidden=true
 $('message').textContent=q.kind==='course'&&pdfBytes(q)>5000000?'Your quote request and reading-library details were saved. Large PDFs remain in your design. Save your complete design below for secure transfer during handover.':'Beginning Concepts has your design and contact details. You’re finished. No email is needed.'
 $('result').innerHTML=`<div class="ticket">Your reference<strong>${esc(ref)}</strong><span>${esc(q.brand)}</span></div><p>Keep this number for questions about your quote. No payment has been taken.</p><button id="copyRef">Copy reference</button><button id="downloadRef">Save my design</button>`
 $('copyRef').onclick=async()=>{try{await navigator.clipboard.writeText(ref);$('copyRef').textContent='Copied ✓'}catch{$('copyRef').textContent='Press and hold the reference to copy'}}
 $('downloadRef').onclick=()=>saveFile({...project,ref},ref)
 try{localStorage.setItem(key()+'.receipt',ref)}catch{}
 $('dialog').scrollTop=0
}
form.onsubmit=async e=>{
 e.preventDefault()
 if($('send').disabled)return
 const fields=Object.fromEntries(new FormData(form))
 for(const k of Object.keys(fields))fields[k]=fields[k].trim()
 const phone=fields.phone.replace(/[\s()+.-]/g,'')
 const fail=(k,msg)=>{form.elements[k].focus();form.elements[k].setCustomValidity(msg);form.elements[k].reportValidity()}
 if(!fields.contact)return fail('contact','Enter your name.')
 if(!fields.email&&!phone)return fail('phone','Please enter a phone number or email so we can reply.')
 if(fields.phone&&!/^\d{7,15}$/.test(phone))return fail('phone','Check your phone number, including the area code.')
 if(fields.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.email))return fail('email','Check the email address.')
 const brief=[]
 if(quick)brief.push(project===classicRequest?'Reference: beginningconcepts.org/website-demo/':'Template request. Sample content may need replacing.')
 if(!$('sitePlan').hidden){
 brief.push($('designPlan').value,$('domainPlan').value)
 if(!$('improveRow').hidden&&$('improve').value.trim())brief.push('Changes: '+$('improve').value.trim())
 if(!$('addressRow').hidden&&$('address').value.trim())brief.push('Domain: '+$('address').value.trim())
 }
 fields.notes=[...brief,fields.notes].filter(Boolean).join('\n')
 const q={...project,...fields}
 // Quotes can carry reading metadata without trying to transfer large client manuals through the 12 MB intake.
 let submitted=q;
 if(q.kind==='course'&&pdfBytes(q)>5000000){
 submitted={...q,library:(q.library||[]).map(({pdf,...m})=>({...m,pendingTransfer:!!pdf})),items:q.items.map(({pdf,...m})=>({...m,pendingPdfTransfer:!!pdf})),notes:[q.notes,'Large PDF files retained in the downloadable course design. Arrange secure transfer during handover.'].filter(Boolean).join('\n')};
 }
 const raw=JSON.stringify(submitted)
 if(lastBody===raw&&confirmed){receipt(confirmed,q);return}
 if(raw!==lastBody){lastBody=raw;lastToken=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');confirmed=''}
 const body=JSON.stringify({...submitted,requestToken:lastToken})
 const size=new Blob([body]).size
 $('send').disabled=$('close').disabled=true;$('send').textContent='Sending…';$('message').textContent='Saving your request. Please keep this window open.';$('result').replaceChildren()
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),60000)
 try{
 if(size>12000000)throw Error('This design is over 12 MB. Remove a large file or use the email option below.')
 const response=await fetch('https://bc-converter-production.up.railway.app/studio/submit',{method:'POST',body,signal:controller.signal})
 if(response.status===429)throw Error('Please wait ten minutes before trying again.')
 if(response.status===400)throw Error('Check your contact details and try again.')
 if(!response.ok)throw Error('The server could not save your design. Please try again.')
 const ref=(await response.json()).ref
 if(!/^BC-[A-Z]{3}-[A-F0-9]{12}$/.test(ref))throw Error('Please try again.')
 confirmed=ref;receipt(ref,q)
 }catch(err){
 $('dtitle').textContent='Request unconfirmed'
 $('message').textContent='We couldn’t confirm delivery. '+(err.name==='Error'&&err.message?err.message:'Check your connection and try again.')
 $('result').innerHTML='<details open><summary>Send by email instead</summary><p>1. Download the design below.<br>2. Open your email, attach the downloaded file and press Send. Opening the draft alone does not send it.</p><button id="backup">1. Download design</button><a class="button" id="mail">2. Open email draft</a><p>beginningconcepts.org@gmail.com</p></details>'
 $('backup').onclick=()=>saveFile(q,'BC-'+kind)
 $('mail').href='mailto:beginningconcepts.org@gmail.com?subject='+encodeURIComponent('Quote request · '+q.brand)+'&body='+encodeURIComponent(['Please quote for my '+titles[kind]+' design. I have attached my project.',q.contact,q.phone,q.email].join('\n'))
 $('message').scrollIntoView({block:'center'})
 }finally{clearTimeout(timeout);$('send').disabled=$('close').disabled=false;$('send').textContent=confirmed?'Send my request':'Try again'}
}
form.oninput=()=>{form.elements.phone.setCustomValidity('');form.elements.email.setCustomValidity('');form.elements.contact.setCustomValidity('')}
$('dialog').onclose=()=>{if(form.hidden){form.reset();if($('sample').open)$('sample').close();if(inGallery)gallery()}}
const classicEntry=kind==='website'&&new URLSearchParams(location.search).get('sample')==='classic'
loadDraft().then(()=>{
 if(!classicEntry||kind!=='website')return
 classicRequest=Object.assign(fresh('website'),{brand:'Website demo',tag:'Your brand. Your story.',title:'Make your business stand out.',description:'Introduce your business with a powerful headline, a compelling message and a beautiful online presence.',button:'Explore our services',heading:'Our services',color:'#102b46',items:['Your first service','Your second service','Your third service'].map(title=>({title,text:''}))})
 ask(classicRequest,true)
})
