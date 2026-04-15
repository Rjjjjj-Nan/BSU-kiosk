// ============================================================
// CampusData.js
// BSU Lipa Campus Directory
// ============================================================

'use strict';

const CAMPUS_DATA = {

  'TSB': {
    tag : 'Technology & Science Building',
    sub : '5 floors · elevator access · west side of campus',
    floors: [
      {
        label: '1F',
        name : 'Student Services & Finance',
        rooms: [
          { name: 'Cashier',                                    loc: 'Ground floor', color: '#3db86a', tag: 'service' },
          { name: 'Registration Services',                      loc: 'Ground floor', color: '#3db86a', tag: 'service' },
          { name: 'Scholarship & Financial Assistance Office',  loc: 'Ground floor', color: '#3db86a', tag: 'service' },
          { name: 'Accounting Office',                          loc: 'Ground floor', color: '#5a9de0', tag: 'admin'   },
        ],
        layout: [
          ['cashier', 'Cashier',              2,  2, 22, 18, '#3db86a'],
          ['reg',     'Registration\nServices',26, 2, 24, 18, '#3db86a'],
          ['schol',   'Scholarship &\nFinancial', 52, 2, 26, 18, '#3db86a'],
          ['acct',    'Accounting\nOffice',   80, 2, 22, 18, '#5a9de0'],
        ],
      },
      {
        label: '2F',
        name : 'Executive Offices',
        rooms: [
          { name: 'Office of the Vice Chancellor for Development & External Affairs', loc: 'Middle',                    color: '#5a9de0', tag: 'admin' },
          { name: 'Office of the Chancellor',                                          loc: 'Right side — near elevator', color: '#5a9de0', tag: 'admin' },
          { name: 'Office (room to be confirmed)',                                     loc: 'Left side',                  color: '#5a9de0', tag: 'admin' },
        ],
        layout: [
          ['r2l',         'Office\n(TBC)',              2,  2, 20, 18, '#5a9de0'],
          ['vcdev',       'VC Dev &\nExt. Affairs',    24,  2, 42, 18, '#5a9de0'],
          ['chancellor',  'Office of\nthe Chancellor', 68,  2, 26, 18, '#5a9de0'],
          ['elev2',       'ELEV',                      96,  2,  6, 18, '#444466'],
        ],
      },
      {
        label: '3F',
        name : 'Research & Extension',
        rooms: [
          { name: 'Office of the Vice Chancellor for Research, Development & Extension Services', loc: 'Middle',   color: '#5a9de0', tag: 'admin' },
          { name: 'Office (room to be confirmed)',                                                  loc: 'Left side', color: '#5a9de0', tag: 'admin' },
          { name: 'Office (room to be confirmed)',                                                  loc: 'Right side',color: '#5a9de0', tag: 'admin' },
        ],
        layout: [
          ['r3l',   'Office\n(TBC)',                  2,  2, 20, 18, '#5a9de0'],
          ['vcres', 'VC Research, Dev\n& Extension', 24,  2, 50, 18, '#5a9de0'],
          ['r3r',   'Office\n(TBC)',                 76,  2, 20, 18, '#5a9de0'],
          ['elev3', 'ELEV',                          98,  2,  4, 18, '#444466'],
        ],
      },
      {
        label: '4F',
        name : 'College of Informatics & ICT',
        rooms: [
          { name: 'College of Informatics & Computing Sciences (CICS)', loc: 'Left side — near elevator', color: '#b06af0', tag: 'college' },
          { name: 'Office of the VC for Research, Development & Extension Services', loc: 'Middle',       color: '#5a9de0', tag: 'admin'   },
          { name: 'ICT Services',                                                      loc: 'Left side',   color: '#5a9de0', tag: 'admin'   },
        ],
        layout: [
          ['elev4', 'ELEV',             2,  2,  5, 18, '#444466'],
          ['cics',  'CICS\nOffice',     9,  2, 28, 18, '#b06af0'],
          ['ict',   'ICT\nServices',   39,  2, 22, 18, '#5a9de0'],
          ['vcres4','VC Research\n& Extension', 63, 2, 39, 18, '#5a9de0'],
        ],
      },
      {
        label: '5F',
        name : 'Laboratories',
        rooms: [
          { name: 'TSB 503 — Computer Laboratory 1', loc: 'Right side — near elevator', color: '#e0a030', tag: 'lab' },
          { name: 'TSB 502 — Computer Laboratory 2', loc: 'Middle',                      color: '#e0a030', tag: 'lab' },
          { name: 'Chemistry Laboratory',             loc: 'Left side',                   color: '#e0a030', tag: 'lab' },
        ],
        layout: [
          ['chem',  'Chem\nLab',       2,  2, 28, 18, '#e0a030'],
          ['com2',  'TSB 502\nComLab 2',32, 2, 30, 18, '#e0a030'],
          ['com1',  'TSB 503\nComLab 1',64, 2, 28, 18, '#e0a030'],
          ['elev5', 'ELEV',            94,  2,  8, 18, '#444466'],
        ],
      },
    ],
  },

  'VMB': {
    tag : 'Higher Education Building',
    sub : '5 floors · main academic building · centre of campus',
    floors: [
      {
        label: '1F',
        name : 'Student Services & Laboratories',
        rooms: [
          { name: 'Guidance & Counselling Office',            loc: 'Left side',        color: '#3db86a', tag: 'service' },
          { name: 'Property & Supply Office',                 loc: 'After Guidance',   color: '#5a9de0', tag: 'admin'   },
          { name: 'General Services Office',                  loc: 'Middle',           color: '#5a9de0', tag: 'admin'   },
          { name: 'Physics Laboratory',                       loc: 'Right side',       color: '#e0a030', tag: 'lab'     },
          { name: 'Biology Laboratory',                       loc: 'After Physics Lab',color: '#e0a030', tag: 'lab'     },
          { name: 'Sports Development, Culture & Arts Office',loc: 'Ground floor',     color: '#5a9de0', tag: 'admin'   },
          { name: 'College of Teacher Education',             loc: 'Ground floor',     color: '#b06af0', tag: 'college' },
        ],
        layout: [
          ['guid',  'Guidance &\nCounselling', 2,  2, 20, 18, '#3db86a'],
          ['prop',  'Property &\nSupply',      24, 2, 18, 18, '#5a9de0'],
          ['gen',   'General\nServices',       44, 2, 18, 18, '#5a9de0'],
          ['phys',  'Physics\nLab',            64, 2, 18, 18, '#e0a030'],
          ['bio',   'Bio\nLab',                84, 2, 18, 18, '#e0a030'],
        ],
      },
      {
        label: '2F',
        name : 'Academic Affairs & College Offices',
        rooms: [
          { name: 'Office of the Vice Chancellor for Academic Affairs (OVCAA)', loc: 'Left side',         color: '#5a9de0', tag: 'admin'   },
          { name: 'Procurement Office',                                           loc: 'After OVCAA',      color: '#5a9de0', tag: 'admin'   },
          { name: 'College of Engineering Technology',                            loc: 'Right side',       color: '#b06af0', tag: 'college' },
          { name: 'Faculty & Guest Lecturer Rooms',                               loc: 'Right side',       color: '#888899', tag: 'class'   },
        ],
        layout: [
          ['ovcaa', 'OVCAA\nOffice',      2,  2, 30, 18, '#5a9de0'],
          ['proc',  'Procurement\nOffice',34, 2, 22, 18, '#5a9de0'],
          ['cet',   'College of\nEng. Tech.',58,2, 26, 18, '#b06af0'],
          ['fac',   'Faculty\nRooms',     86, 2, 16, 18, '#888899'],
        ],
      },
      {
        label: '3F',
        name : 'Labs, College Offices & Classrooms',
        rooms: [
          { name: 'VMB Lab 1',                                             loc: 'Left side',  color: '#e0a030', tag: 'lab'     },
          { name: 'VMB Lab 2',                                             loc: 'Left side',  color: '#e0a030', tag: 'lab'     },
          { name: 'College of Accountancy, Business & Economics (CABE)',   loc: 'Middle',     color: '#b06af0', tag: 'college' },
          { name: 'College of Arts & Sciences (CAS)',                      loc: 'Middle',     color: '#b06af0', tag: 'college' },
          { name: 'Room VMB 304',                                          loc: 'Right side', color: '#888899', tag: 'class'   },
          { name: 'Room VMB 305',                                          loc: 'Right side', color: '#888899', tag: 'class'   },
        ],
        layout: [
          ['lab1', 'VMB\nLab 1',    2,  2, 16, 18, '#e0a030'],
          ['lab2', 'VMB\nLab 2',   20,  2, 16, 18, '#e0a030'],
          ['cabe', 'CABE\nOffice', 38,  2, 24, 18, '#b06af0'],
          ['cas',  'CAS\nOffice',  64,  2, 18, 18, '#b06af0'],
          ['304',  'VMB 304',      84,  2, 10, 18, '#888899'],
          ['305',  'VMB 305',      96,  2,  6, 18, '#888899'],
        ],
      },
      {
        label: '4F',
        name : 'Classrooms',
        rooms: [
          { name: 'Room VMB 401', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room VMB 402', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room VMB 403', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room VMB 404', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room VMB 405', loc: 'Floor 4', color: '#888899', tag: 'class' },
        ],
        layout: [
          ['401','VMB 401', 2,  2, 18, 18, '#888899'],
          ['402','VMB 402',22,  2, 18, 18, '#888899'],
          ['403','VMB 403',42,  2, 18, 18, '#888899'],
          ['404','VMB 404',62,  2, 18, 18, '#888899'],
          ['405','VMB 405',82,  2, 18, 18, '#888899'],
        ],
      },
      {
        label: '5F',
        name : 'Classrooms & Conference Hall',
        rooms: [
          { name: 'Room VMB 501',          loc: 'Floor 5', color: '#888899', tag: 'class' },
          { name: 'Room VMB 502',          loc: 'Floor 5', color: '#888899', tag: 'class' },
          { name: 'Room VMB 503',          loc: 'Floor 5', color: '#888899', tag: 'class' },
          { name: 'Multimedia Conference Hall', loc: 'Right side — floor 5', color: '#40b0b0', tag: 'event' },
        ],
        layout: [
          ['501', 'VMB 501',  2,  2, 18, 18, '#888899'],
          ['502', 'VMB 502', 22,  2, 18, 18, '#888899'],
          ['503', 'VMB 503', 42,  2, 18, 18, '#888899'],
          ['conf','Multimedia\nConference', 62, 2, 40, 18, '#40b0b0'],
        ],
      },
    ],
  },

  'GZB': {
    tag : 'Gregorio Zara Building',
    sub : '3 floors · north side of campus',
    floors: [
      {
        label: '1F',
        name : 'Canteen, NSTP & Offices',
        rooms: [
          { name: 'National Service Training Program (NSTP)', loc: 'Left side',             color: '#5a9de0', tag: 'admin' },
          { name: 'Canteen',                                   loc: 'Middle — food court',   color: '#e08030', tag: 'food'  },
          { name: 'Resource Generation Office',                loc: 'Right side',             color: '#5a9de0', tag: 'admin' },
        ],
        layout: [
          ['nstp',    'NSTP\nOffice',              2,  2, 20, 18, '#5a9de0'],
          ['canteen', 'CANTEEN',                  24,  2, 54, 18, '#e08030'],
          ['rgo',     'Resource\nGeneration',     80,  2, 22, 18, '#5a9de0'],
        ],
      },
      {
        label: '2F',
        name : 'Classrooms',
        rooms: [
          { name: 'Room GZB 201', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room GZB 202', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room GZB 203', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room GZB 204', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room GZB 205', loc: 'Floor 2', color: '#888899', tag: 'class' },
        ],
        layout: [
          ['201','GZB 201', 2,  2, 18, 18, '#888899'],
          ['202','GZB 202',22,  2, 18, 18, '#888899'],
          ['203','GZB 203',42,  2, 18, 18, '#888899'],
          ['204','GZB 204',62,  2, 18, 18, '#888899'],
          ['205','GZB 205',82,  2, 18, 18, '#888899'],
        ],
      },
      {
        label: '3F',
        name : 'Classrooms & Discipline Office',
        rooms: [
          { name: 'Room GZB 301',            loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room GZB 302',            loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room GZB 303',            loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room GZB 304',            loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room GZB 305',            loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Student Discipline Office',loc: 'Floor 3', color: '#5a9de0', tag: 'admin' },
        ],
        layout: [
          ['301','GZB 301', 2,  2, 15, 18, '#888899'],
          ['302','GZB 302',19,  2, 15, 18, '#888899'],
          ['303','GZB 303',36,  2, 15, 18, '#888899'],
          ['304','GZB 304',53,  2, 15, 18, '#888899'],
          ['305','GZB 305',70,  2, 14, 18, '#888899'],
          ['sdo','Student\nDiscipline',86, 2, 16, 18, '#5a9de0'],
        ],
      },
    ],
  },

  'ABB': {
    tag : 'Admin & Academic Building',
    sub : '5 floors · east side · bridge to GYM',
    floors: [
      {
        label: '1F',
        name : 'Classrooms',
        rooms: [
          { name: 'Room ABB 101', loc: 'Floor 1', color: '#888899', tag: 'class' },
          { name: 'Room ABB 102', loc: 'Floor 1', color: '#888899', tag: 'class' },
          { name: 'Room ABB 103', loc: 'Floor 1', color: '#888899', tag: 'class' },
          { name: 'Room ABB 104', loc: 'Floor 1', color: '#888899', tag: 'class' },
        ],
        layout: [
          ['101','ABB 101', 2,  2, 22, 18, '#888899'],
          ['102','ABB 102',26,  2, 22, 18, '#888899'],
          ['103','ABB 103',50,  2, 22, 18, '#888899'],
          ['104','ABB 104',74,  2, 22, 18, '#888899'],
        ],
      },
      {
        label: '2F',
        name : 'Classrooms',
        rooms: [
          { name: 'Room ABB 201', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room ABB 202', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room ABB 203', loc: 'Floor 2', color: '#888899', tag: 'class' },
          { name: 'Room ABB 204', loc: 'Floor 2', color: '#888899', tag: 'class' },
        ],
        layout: [
          ['201','ABB 201', 2,  2, 22, 18, '#888899'],
          ['202','ABB 202',26,  2, 22, 18, '#888899'],
          ['203','ABB 203',50,  2, 22, 18, '#888899'],
          ['204','ABB 204',74,  2, 22, 18, '#888899'],
        ],
      },
      {
        label: '3F',
        name : 'Classrooms',
        rooms: [
          { name: 'Room ABB 301', loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room ABB 302', loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room ABB 303', loc: 'Floor 3', color: '#888899', tag: 'class' },
          { name: 'Room ABB 304', loc: 'Floor 3', color: '#888899', tag: 'class' },
        ],
        layout: [
          ['301','ABB 301', 2,  2, 22, 18, '#888899'],
          ['302','ABB 302',26,  2, 22, 18, '#888899'],
          ['303','ABB 303',50,  2, 22, 18, '#888899'],
          ['304','ABB 304',74,  2, 22, 18, '#888899'],
        ],
      },
      {
        label: '4F',
        name : 'Classrooms',
        rooms: [
          { name: 'Room ABB 401', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room ABB 402', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room ABB 403', loc: 'Floor 4', color: '#888899', tag: 'class' },
          { name: 'Room ABB 404', loc: 'Floor 4', color: '#888899', tag: 'class' },
        ],
        layout: [
          ['401','ABB 401', 2,  2, 22, 18, '#888899'],
          ['402','ABB 402',26,  2, 22, 18, '#888899'],
          ['403','ABB 403',50,  2, 22, 18, '#888899'],
          ['404','ABB 404',74,  2, 22, 18, '#888899'],
        ],
      },
      {
        label: '5F',
        name : 'University Library',
        rooms: [
          { name: 'University Library', loc: 'Entire 5th floor', color: '#3db86a', tag: 'service' },
        ],
        layout: [
          ['lib', 'UNIVERSITY LIBRARY', 2, 2, 98, 18, '#3db86a'],
        ],
      },
    ],
  },

  'GYM': {
    tag : 'University Gymnasium',
    sub : 'Multi-purpose sports & events hall · connected to ABB',
    floors: [
      {
        label: 'Main',
        name : 'Main Hall',
        rooms: [
          { name: 'Main Sports Hall', loc: 'Full interior — multi-purpose', color: '#3db86a', tag: 'service' },
        ],
        layout: [
          ['hall', 'MAIN SPORTS HALL', 2, 2, 98, 18, '#3db86a'],
        ],
      },
    ],
  },

  'FACADE': {
    tag : 'Main Entrance & Facade',
    sub : 'BSU Lipa gate · university shop · BSU monument',
    floors: [
      {
        label: 'Ground',
        name : 'Entrance Complex',
        rooms: [
          { name: 'University Shop',       loc: 'Right side of main gate', color: '#e08030', tag: 'food'     },
          { name: 'Guard / Security Post', loc: 'Main gate',               color: '#e05a5a', tag: 'security' },
          { name: 'BSU Lipa Monument',     loc: 'Centre plaza',            color: '#888899', tag: 'class'    },
          { name: 'Pedestrian Gate',       loc: 'Left side',               color: '#888899', tag: 'class'    },
          { name: 'Vehicle Gate',          loc: 'Right side',              color: '#888899', tag: 'class'    },
          { name: 'Office Wing',           loc: 'Left of main entrance',   color: '#5a9de0', tag: 'admin'    },
        ],
        layout: [
          ['gatel',   'Gate L',             2,  2, 11, 18, '#555577'],
          ['offwing', 'Office\nWing',       15, 2, 18, 18, '#5a9de0'],
          ['facade',  'MAIN ENTRANCE',      35, 2, 28, 18, '#cc2222'],
          ['shop',    'Univ.\nShop',        65, 2, 16, 18, '#e08030'],
          ['gater',   'Gate R',             83, 2, 10, 18, '#555577'],
          ['monument','MONUMENT',           35,22, 28, 10, '#888899'],
        ],
      },
    ],
  },
};
