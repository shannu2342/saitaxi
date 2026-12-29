// All business content lives here. Prices are "from, per person", as listed on saitaxi.com.
export const PHONE = '919440757277';

export const TOURS = [
  { id:'ooty', img:'mysore', stop:'hills', name:'Bangalore, Mysore and Ooty', nights:4, days:5, price:32450, hotel:'4 star hotel', route:['Bangalore','Mysore','Ooty'],
    about:'Mysore Palace, Chamundi Hill and Krishnarajasagar Dam, then up to the Botanical Garden and Dolphin’s Nose near Ooty.',
    plan:['Arrive in Bangalore','Bangalore to Mysore','Mysore to Ooty','A full day in Ooty','Departure from Ooty'] },
  { id:'munnar', img:'munnar', stop:'hills', name:'Bangalore to Kerala', nights:2, days:3, price:5450, hotel:'4 star hotel', route:['Bangalore','Munnar'],
    about:'A quick escape to Munnar’s tea and spice plantations, with South Indian food and Ayurveda retreats on the way.',
    plan:['Arrive in Munnar','Munnar sightseeing','Departure from Munnar'] },

  { id:'shimla-manali', img:'shimla', stop:'himachal', name:'Shimla and Manali', nights:6, days:7, price:14800, hotel:'3 star hotel', route:['Chandigarh','Shimla','Manali'],
    about:'Mall Road and Christ Church in Shimla, Hidimba Temple in Manali, and a day out towards Rohtang Pass.',
    plan:['Arrive in Shimla','Shimla to Kufri','Shimla to Manali','Manali to Rohtang Pass','Manali sightseeing','Manali to Chandigarh','Departure from Chandigarh'] },
  { id:'kinnaur', img:'kinnaur', stop:'himachal', name:'Shimla to Manali via Kinnaur', nights:5, days:6, price:20200, hotel:'3 star hotel', route:['Narkanda','Hatu Peak','Sangla','Kinnaur'],
    about:'The quieter side of Himachal: a meadow trek, Hatu Peak, the Kinnaur valley and Chitkul.',
    plan:['Chandigarh to Narkanda','Trek to Jhamunda Meadow, Hatu Peak and Jao Bag','Narkanda to Kinnaur','Kinnaur to Chitkul','Kinnaur to Narkanda via Sarahan','Narkanda to Chandigarh'] },
  { id:'himachal', img:'dharamshala', stop:'himachal', name:'Best of Himachal', nights:10, days:11, price:21200, hotel:'3 star hotel', route:['Amritsar','Dharamshala','Manali','Shimla','Chandigarh'],
    about:'The full loop, from Amritsar to Dharamshala, over to Manali and its snow point, then home through Shimla.',
    plan:['Arrive in Delhi, on to Amritsar','Amritsar to Dharamshala','Dharamshala city tour','Dharamshala to Manali','Manali sightseeing','Visit to Snow Point','Manali to Shimla','Shimla city tour','Excursion near Shimla','Shimla to Chandigarh','Chandigarh to Delhi'] },

  { id:'golden-triangle', img:'jaipur', stop:'agra', name:'Golden Triangle', nights:5, days:6, price:29500, hotel:'3 star hotel', route:['Delhi','Agra','Jaipur'],
    about:'India’s classic first trip: Delhi, the Taj Mahal and the pink city of Jaipur.',
    plan:['Arrive in Delhi','A day in Delhi','Delhi to Agra, 200 km','Agra to Jaipur, 250 km','A day in Jaipur','Departure from Jaipur'] },
  { id:'chennai-taj', img:'taj', stop:'agra', name:'Chennai to the Taj Mahal', nights:1, days:2, price:31500, hotel:'3 star hotel', route:['Chennai','Delhi','Agra'],
    about:'Fly up from Chennai, see the Taj Mahal, and be home the next day.',
    plan:['Fly from Chennai to Delhi, on to Agra','Agra, then return through Delhi'] },
  { id:'agra-holiday', img:'mathura', stop:'agra', name:'Holidays in Agra', nights:6, days:7, price:37200, hotel:'3 star hotel', route:['Delhi','Mathura','Agra','Jaipur'],
    about:'The Golden Triangle taken slowly, with Mathura, Vrindavan and Fatehpur Sikri along the road.',
    plan:['Arrive in Delhi','Explore Delhi','To Agra by way of Mathura and Vrindavan','Explore Agra','To Jaipur by way of Fatehpur Sikri','Explore Jaipur','Departure'] },
  { id:'agra-kerala', img:'sikri', stop:'agra', name:'Agra from Kerala', nights:6, days:7, price:38200, hotel:'3 star hotel', route:['Delhi','Agra','Fatehpur Sikri','Jaipur'],
    about:'Planned for travellers starting in Kerala: Delhi, the Taj Mahal, Fatehpur Sikri and Jaipur.',
    plan:['Arrive in Delhi','Delhi sightseeing','Delhi to Agra via Sikandrabad','Agra to Jaipur via Fatehpur Sikri','Jaipur sightseeing','Departure from Jaipur','Arrive home'] },

  { id:'havelock', img:'havelock', stop:'andaman', name:'Port Blair and Havelock', nights:5, days:6, price:17750, hotel:'3 star hotel', route:['Port Blair','Neil Island','Havelock'],
    about:'Cellular Jail in Port Blair, then ferries out to the beaches of Havelock.',
    plan:['Arrive in Port Blair','Port Blair','Neil Island','Havelock Island to Port Blair','Port Blair','Departure'] },
  { id:'neil', img:'neil', stop:'andaman', name:'Port Blair, Havelock and Neil', nights:6, days:7, price:21500, hotel:'3 star hotel', route:['Port Blair','Havelock','Neil Island'],
    about:'One more night for the quiet sands and Natural Bridge of Neil Island.',
    plan:['Arrive in Port Blair','Port Blair','Neil Island','Havelock Island to Port Blair','Port Blair','Port Blair','Departure'] },
  { id:'andaman-blr', img:'coral', stop:'andaman', name:'Andaman honeymoon from Bangalore', nights:3, days:4, price:22750, hotel:'4 star hotel', route:['Bangalore','Port Blair','Havelock'],
    about:'A short island honeymoon that starts and ends in Bangalore.',
    plan:['Arrive in Port Blair','Port Blair sightseeing','Havelock Island and back to Port Blair','Departure to Bangalore'] },
  { id:'andaman-honeymoon', img:'honeymoon', stop:'andaman', name:'Andaman honeymoon', nights:5, days:6, price:23750, hotel:'3 star hotel', route:['Port Blair','Havelock','Ross Island'],
    about:'Two unhurried days on Havelock, plus Ross Island and North Bay.',
    plan:['Arrive in Port Blair','Port Blair to Havelock Island','On Havelock Island','Havelock Island to Port Blair','Ross Island and North Bay','Departure'] },
];

export const ABROAD = [
  { id:'srilanka',  name:'Sri Lanka', at:[7.0,80.8],  tours:['Heritage of Sri Lanka','Classical Sri Lanka','Lankan Nature and Wildlife','Sri Lanka Honeymoon'] },
  { id:'maldives',  name:'Maldives',  at:[4.17,73.5], tours:['Maldives with Sri Lanka','Maldives Sightseeing and Adventure','Maldives Exploration'] },
  { id:'dubai',     name:'Dubai',     at:[25.2,55.27],tours:['Exciting UAE','Dubai Delight','Amazing Dubai','Dubai and Abu Dhabi'] },
  { id:'nepal',     name:'Nepal',     at:[27.7,85.3], tours:['Muktinath and Pashupatinath Yatra','Nepal Temple Tour','Ganesh Himal Trek','Everest Base Camp Lodge Trek'] },
  { id:'bhutan',    name:'Bhutan',    at:[27.47,89.64],tours:['Simply Bhutan by Land','Budget Friendly Bhutan','Bhutan Short Tour','Home of Happiness'] },
  { id:'thailand',  name:'Thailand',  at:[13.75,100.5],tours:['Thailand Honeymoon','Pattaya Easy Tour','Bangkok Pattaya Weekender','Krabi Easy Tour','Koh Samui Easy Tour'] },
  { id:'malaysia',  name:'Malaysia',  at:[3.14,101.7],tours:['Exciting Malaysia','Malaysia Wildlife','Mesmerizing Malaysia','Malaysia, Truly Asia'] },
  { id:'singapore', name:'Singapore', at:[1.35,103.8],tours:['Best of Singapore','Unexplored Singapore','Exciting Singapore','Singapore Super Saver Family'] },
  { id:'vietnam',   name:'Vietnam',   at:[21.03,105.85],tours:['Essential Vietnam','Vietnam at a Glance','Majestic Vietnam','North Vietnam'] },
  { id:'indonesia', name:'Bali',      at:[-8.65,115.2],tours:['Honeymoon in Bali','Magnificent Bali','Adventurous Bali','Classical Bali'] },
  { id:'hongkong',  name:'Hong Kong and Macau', short:'Hong Kong', at:[22.3,114.17],tours:['Hong Kong with Macau and Guangzhou','Hong Kong with Macau and Shenzhen','Hong Kong with Disneyland','Hong Kong and Macau Classic'] },
  { id:'australia', name:'Australia', at:[-33.87,151.2],tours:['Australian Memories','Australian Extravaganza','Australian Essence','Honeymoon in Australia'] },
];

export const REGIONS = [
  { name:'Kerala', img:'kerala', tours:['Wonders of Kerala','Munnar Hills','Kerala Honeymoon','Alleppey Honeymoon','Houseboat Honeymoon'] },
  { name:'Kashmir', img:'kashmir', tours:['Srinagar, Gulmarg and Pahalgam','Kashmir and Leh Ladakh','Kashmir Paradise','Kashmir Nature and Culture','Vaishno Devi and Srinagar'] },
  { name:'Rajasthan', img:'rajasthan', tours:['Rajasthan Wildlife','Rajasthan Desert','Rajasthan Honeymoon','Jodhpur and Udaipur'] },
  { name:'Leh Ladakh', img:'ladakh', tours:['Leh and Nubra','Leh Ladakh and Pangong Lake','Leh Ladakh with Tso Moriri','Bangalore to Leh Ladakh'] },
  { name:'Kailash Mansarovar', tours:['Yatra by road','Yatra by helicopter','Yatra via Lhasa'] },
  { name:'Uttarakhand', img:'family', tours:['Best of Uttarakhand','Nainital, Ranikhet and Corbett','Haridwar, Rishikesh and Mussoorie','Nainital and Corbett','Badrinath'] },
  { name:'Delhi', tours:['Delhi, Agra and Jaipur Luxury','Delhi Sightseeing by Car','Delhi, Manali and Agra','Haridwar, Rishikesh, Mussoorie, Corbett and Nainital'] },
  { name:'Jaipur', img:'jaipur', tours:['Jaipur Honeymoon','Jaipur from Mumbai','Jaipur Sightseeing, 3 days','Jaipur and Udaipur, 3 days'] },
  { name:'Gujarat', tours:['Dwarka and Somnath with Diu','Gir and Diu','Dwarka and Somnath','Gujarat Temples'] },
  { name:'Madhya Pradesh', tours:['Bandhavgarh and Kanha','Khajuraho','Khajuraho and Bandhavgarh','Golden Triangle from Indore'] },
  { name:'Odisha', tours:['Best of Odisha','Bhubaneswar, Konark and Puri','Odisha Travel Package','East India Golden Triangle'] },
];

export const SERVICES = ['Taxi','Coach or bus','Train tickets','Flight tickets','Hotel booking','Money exchange'];
