-- HyProcure seed data (dev/local only — no default admin password)

insert into public.categories (id, name, slug, parent_id, icon, description, sort_order) values
(1, 'Hydrogen Gas', 'hydrogen-gas', null, 'fa-atom', 'High purity hydrogen gas cylinders and bulk supply solutions', 1),
(2, 'Electrolyzers & Fuel Cells', 'electrolyzers-fuel-cells', null, 'fa-bolt', 'Water electrolysis systems and hydrogen fuel cell stacks', 2),
(3, 'Storage Systems', 'storage-systems', null, 'fa-database', 'Compressed, liquid, and solid-state hydrogen storage solutions', 3),
(4, 'Refuelling Infrastructure', 'refuelling-infrastructure', null, 'fa-gas-pump', 'Hydrogen refuelling station components and systems', 4),
(5, 'Sensors & Instrumentation', 'sensors-instrumentation', null, 'fa-gauge-high', 'Hydrogen detection, flow, pressure and analytical instruments', 5),
(6, 'Balance of Plant', 'balance-of-plant', null, 'fa-sitemap', 'Pumps, compressors, heat exchangers and BOP components', 6),
(7, 'Valves & Fittings', 'valves-fittings', null, 'fa-wrench', 'Specialty valves, regulators, and high-pressure fittings', 7),
(8, 'Membranes & Materials', 'membranes-materials', null, 'fa-layer-group', 'PEM membranes, electrodes, and catalyst materials', 8)
on conflict (slug) do nothing;

insert into public.categories (id, name, slug, parent_id, sort_order) values
(9, 'PEM Electrolyzers', 'pem-electrolyzers', 2, 1),
(10, 'Alkaline Electrolyzers', 'alkaline-electrolyzers', 2, 2),
(11, 'SOEC Electrolyzers', 'soec-electrolyzers', 2, 3),
(12, 'PEM Fuel Cells', 'pem-fuel-cells', 2, 4),
(13, 'SOFC Fuel Cells', 'sofc-fuel-cells', 2, 5),
(14, 'Type I Cylinders', 'type-i-cylinders', 3, 1),
(15, 'Type IV Cylinders', 'type-iv-cylinders', 3, 2),
(16, 'Tube Trailers', 'tube-trailers', 3, 3),
(17, 'Pressure Regulators', 'pressure-regulators', 7, 1),
(18, 'Ball Valves', 'ball-valves', 7, 2),
(19, 'Check Valves', 'check-valves', 7, 3)
on conflict (slug) do nothing;

select setval(pg_get_serial_sequence('public.categories', 'id'), (select max(id) from public.categories));

insert into public.products (id, name, slug, category_id, subcategory_id, short_description, description, specifications, image_urls, featured, status) values
(1, 'PEM Electrolyzer Stack 5kW', 'pem-electrolyzer-stack-5kw', 2, 9,
'High-efficiency PEM electrolyzer stack for green hydrogen production up to 5kW.',
'The PEM Electrolyzer Stack 5kW is designed for industrial green hydrogen production. Built with Nafion membranes and titanium bipolar plates, it delivers consistent high-purity hydrogen at 99.999% with minimal degradation over its operational lifetime. Ideal for laboratory setups, pilot plants, and integration into larger electrolyzer systems.',
'{"material":"Titanium bipolar plates, Nafion membrane","pressure_rating":"30 bar","temperature_range":"20-80°C","dimensions":"350 x 250 x 180 mm","certification":"CE, ISO 22734","hydrogen_purity":"99.999%","power_consumption":"4.8 kWh/Nm³","production_rate":"1.0 Nm³/h","current_density":"2.0 A/cm²","active_area":"300 cm²"}'::jsonb,
'["/images/pem-electrolyzer.jpg"]'::jsonb, true, 'active'),
(2, 'Alkaline Electrolyzer Module 100kW', 'alkaline-electrolyzer-100kw', 2, 10,
'Industrial-grade alkaline electrolyzer module delivering 100kW hydrogen output.',
'A robust alkaline water electrolysis module designed for heavy industrial hydrogen production. The system employs advanced diaphragm technology and optimized electrode geometry for maximum efficiency. Designed for integration into large-scale hydrogen production plants.',
'{"material":"Nickel electrodes, Zirfon diaphragm","pressure_rating":"10 bar","temperature_range":"70-90°C","dimensions":"1200 x 800 x 1800 mm","certification":"ATEX, CE, ISO 22734","hydrogen_purity":"99.9%","power_consumption":"4.5 kWh/Nm³","production_rate":"20 Nm³/h","efficiency":">75%"}'::jsonb,
'["/images/alkaline-electrolyzer.jpg"]'::jsonb, true, 'active'),
(3, 'PEM Fuel Cell Stack 10kW', 'pem-fuel-cell-stack-10kw', 2, 12,
'High-power PEM fuel cell stack for stationary and mobility applications.',
'The 10kW PEM Fuel Cell Stack delivers reliable electrical power generation from hydrogen. Featuring proprietary membrane electrode assemblies with platinum-based catalysts, this stack is optimized for high power density and durability in harsh environments.',
'{"material":"Carbon fiber GDL, Platinum catalyst, PFSA membrane","pressure_rating":"2.5 bar","temperature_range":"60-80°C","dimensions":"400 x 300 x 250 mm","certification":"CE, IEC 62282","peak_power":"10 kW","nominal_voltage":"48V","stack_efficiency":">55%","operating_pressure":"1.5-2.5 bar"}'::jsonb,
'["/images/pem-fuel-cell.jpg"]'::jsonb, true, 'active'),
(4, 'Type IV Hydrogen Cylinder 70MPa', 'type-iv-hydrogen-cylinder-70mpa', 3, 15,
'Carbon fibre composite Type IV cylinder rated at 700 bar for high-pressure hydrogen storage.',
'Our Type IV hydrogen cylinders feature a HDPE liner with carbon fibre reinforced polymer (CFRP) overwrap. Designed to withstand 700 bar working pressure, these cylinders are ideal for fuel cell electric vehicles (FCEVs), hydrogen dispensing, and portable hydrogen storage applications.',
'{"material":"HDPE liner, CFRP overwrap","pressure_rating":"700 bar (70 MPa)","temperature_range":"-40°C to +85°C","capacity":"5 kg H₂ at 700 bar","dimensions":"Ø360 x 1050 mm","weight":"28 kg","certification":"EC79, GTR13, ISO 11119-3","water_volume":"150L","burst_pressure":">1750 bar"}'::jsonb,
'["/images/type-iv-cylinder.jpg"]'::jsonb, true, 'active'),
(5, 'Hydrogen Leak Detector - Electrochemical', 'hydrogen-leak-detector-electrochemical', 5, null,
'Fixed-point electrochemical hydrogen gas detector for industrial safety monitoring.',
'A precision electrochemical sensor for continuous hydrogen gas detection in industrial environments. Features auto-zero calibration, temperature compensation, and 4-20mA analog output for seamless SCADA integration. Designed for use in electrolysis plants, fuel cell rooms, and hydrogen storage areas.',
'{"material":"316L stainless steel housing","detection_range":"0-100% LEL (0-4% vol H₂)","response_time":"T90 < 30 seconds","operating_temperature":"-20°C to +55°C","certification":"ATEX Zone 1 & 2, IECEx, CE","output":"4-20mA, MODBUS RTU","power_supply":"24V DC","IP_rating":"IP65","accuracy":"±2% full scale"}'::jsonb,
'["/images/hydrogen-detector.jpg"]'::jsonb, true, 'active'),
(6, 'High-Pressure Hydrogen Ball Valve DN25', 'hp-hydrogen-ball-valve-dn25', 7, 18,
'Full-bore ball valve designed for hydrogen service up to 700 bar operating pressure.',
'Engineered specifically for hydrogen compatibility, this full-bore ball valve eliminates hydrogen embrittlement risks through specialized material selection. The valve features PTFE seats for zero-leak performance and is designed for frequent cycling in demanding hydrogen service applications.',
'{"material":"316L SS body, PTFE seats, Inconel stem","pressure_rating":"700 bar","temperature_range":"-196°C to +200°C","size":"DN25 (1 inch)","certification":"ATEX, PED, TA-Luft","connection":"NPT/BSPP","Cv_value":"9.2","leakage_rate":"ISO 5208 Rate A","actuator":"Manual/Pneumatic"}'::jsonb,
'["/images/ball-valve.jpg"]'::jsonb, true, 'active'),
(7, 'Hydrogen Mass Flow Controller 0-100 slm', 'hydrogen-mass-flow-controller-100slm', 5, null,
'High-accuracy thermal mass flow controller for precise hydrogen flow measurement and control.',
'This thermal MFC delivers exceptional accuracy for hydrogen process control applications. Features pressure-independent operation, fast response time, and RS-485/MODBUS communication. Suitable for electrolyzer test benches, fuel cell R&D, and process automation.',
'{"material":"316L SS wetted parts","flow_range":"0-100 slm H₂","accuracy":"±1% full scale","repeatability":"±0.5%","operating_pressure":"0-100 bar","temperature_range":"5-50°C ambient","certification":"CE, ATEX Zone 2","communication":"RS-485, MODBUS RTU, 0-5V analog","response_time":"< 2 seconds","inlet_pressure_max":"100 bar"}'::jsonb,
'["/images/mass-flow-controller.jpg"]'::jsonb, false, 'active'),
(8, 'Hydrogen Compressor 100 bar', 'hydrogen-compressor-100bar', 6, null,
'Oil-free diaphragm hydrogen compressor for compression up to 100 bar.',
'Industrial-grade oil-free diaphragm compressor designed for hydrogen compression without contamination. Suitable for laboratory-scale and pilot plant applications requiring clean hydrogen compression. Features automatic pressure relief, remote monitoring capability, and easy maintenance access.',
'{"type":"Diaphragm","material":"316L SS wetted parts","inlet_pressure":"5-30 bar","outlet_pressure":"up to 100 bar","flow_rate":"10 Nm³/h","motor_power":"7.5 kW","cooling":"Air-cooled","certification":"ATEX, PED, CE","dimensions":"800 x 600 x 1200 mm","weight":"320 kg"}'::jsonb,
'["/images/compressor.jpg"]'::jsonb, false, 'active'),
(9, 'Nafion Membrane N117', 'nafion-membrane-n117', 8, null,
'Standard Nafion® N117 proton exchange membrane for PEM electrolyzers and fuel cells.',
'Nafion N117 is a chemically stabilized perfluorosulfonic acid (PFSA) copolymer membrane widely used in PEM electrolyzers and hydrogen fuel cells. It offers excellent proton conductivity, chemical resistance, and mechanical durability. Available in custom sizes for OEM integration.',
'{"material":"Perfluorosulfonic acid (PFSA) polymer","thickness":"183 μm (7 mil)","equivalent_weight":"1100 g/mol SO3H","proton_conductivity":">0.083 S/cm at 25°C","tensile_strength":">27 MPa","water_uptake":"38% by weight","temperature_range":"Up to 190°C dry","area":"Standard 305x305mm, custom available","certification":"RoHS compliant"}'::jsonb,
'["/images/nafion-membrane.jpg"]'::jsonb, false, 'active'),
(10, 'Hydrogen Pressure Regulator 200 bar to 10 bar', 'hydrogen-pressure-regulator-200bar', 7, 17,
'Single-stage hydrogen pressure regulator for cylinder and high-pressure line service.',
'Precision-engineered single-stage pressure regulator for hydrogen service. Features stainless steel body construction, diaphragm-sensing mechanism, and PCTFE seats for compatibility with high-purity hydrogen. Outlet pressure adjustable via calibrated knob with tamper-proof locking.',
'{"material":"316L SS body, PCTFE seats, Viton O-rings","inlet_pressure":"up to 200 bar","outlet_pressure":"0.5-10 bar adjustable","flow_coefficient":"Cv 0.65","connection":"G3/4\" inlet, G1/4\" outlet","certification":"CE, PED 2014/68/EU","temperature_range":"-20°C to +60°C","relief_valve":"Built-in","dimensions":"120 x 80 x 95 mm","weight":"0.85 kg"}'::jsonb,
'["/images/pressure-regulator.jpg"]'::jsonb, false, 'active')
on conflict (slug) do nothing;

select setval(pg_get_serial_sequence('public.products', 'id'), (select max(id) from public.products));

insert into public.services (id, name, slug, category, short_description, description, capabilities, status) values
(1, 'Custom Electrolyzer Manufacturing', 'custom-electrolyzer-manufacturing', 'Manufacturing Services',
'End-to-end design and manufacturing of custom PEM and alkaline electrolyzer stacks.',
'We offer comprehensive electrolyzer manufacturing services for OEMs, research institutions, and project developers. From membrane electrode assembly (MEA) fabrication to full stack assembly and testing, our manufacturing partners deliver precision-engineered electrolysis systems tailored to your specifications.',
'["MEA fabrication and testing","Bipolar plate manufacturing (titanium, graphite)","Stack assembly and leak testing","Performance characterization","Pressure cycling tests","Custom endplate design","Small batch and pilot production"]'::jsonb, 'active'),
(2, 'Hydrogen Component Testing & Certification', 'hydrogen-component-testing', 'Testing & Certification',
'Third-party testing, validation, and certification of hydrogen components and systems.',
'Our testing partners provide independent third-party validation of hydrogen components against international standards. Services include type approval testing, endurance testing, and certification support for CE, ATEX, and ISO compliance.',
'["Pressure cycling and fatigue testing","Hydrogen compatibility testing","Leak testing (helium mass spectrometry)","ATEX certification support","ISO 22734 compliance testing","Type approval testing for valves and fittings","Performance characterization of fuel cells and electrolyzers"]'::jsonb, 'active'),
(3, 'Hydrogen System Engineering & Design', 'hydrogen-system-engineering', 'Engineering & Design',
'Process engineering, P&ID development, and system integration for hydrogen projects.',
'Our engineering services support EPC contractors and project developers in the design and integration of hydrogen production, storage, and dispensing systems. We provide FEED studies, detailed engineering, and commissioning support.',
'["FEED and conceptual design studies","Process flow diagram (PFD) development","P&ID engineering","Safety and HAZOP studies","Hydrogen system integration","Equipment specifications and vendor selection","Commissioning and startup support"]'::jsonb, 'active'),
(4, 'Electroplating & Surface Coating', 'electroplating-surface-coating', 'Coating & Plating',
'Specialized electroplating and surface treatment for hydrogen component compatibility.',
'Surface treatment services for hydrogen-wetted components requiring specialized coatings for corrosion resistance, hydrogen compatibility, and electrical conductivity. Our partners offer gold plating, titanium coating, and anti-corrosion treatments for bipolar plates and connectors.',
'["Gold and platinum plating for bipolar plates","Titanium nitride (TiN) coating","Anti-corrosion coating for marine hydrogen systems","Surface roughness optimization","Coating adhesion and porosity testing","Custom coating development for OEM parts"]'::jsonb, 'active')
on conflict (slug) do nothing;

select setval(pg_get_serial_sequence('public.services', 'id'), (select max(id) from public.services));
