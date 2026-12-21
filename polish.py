#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Professional polish pass:
1) Bilingual headings (Arabic primary + English in parentheses) for every
   English-only h3 in book parts and exam parts.
2) MCQ options: one option per line (.opt) in both English and Arabic blocks.
3) LTR isolation (bdi) for numbers/symbols inside Arabic question/solution text.
4) True/False markers on their own line (.tf).
"""
import re, sys
from pathlib import Path

PARTS = Path("/home/user/site/parts")

# ---------------------------------------------------------------- helpers --
def bdi_en(en: str) -> str:
    return f'<bdi class="h3-en" dir="ltr" lang="en" data-language="en">({en})</bdi>'

def ar_span(ar: str) -> str:
    return f'<span data-language="ar">{ar}</span>'

# ---------------------------------------------------------------- BOOK h3 --
BOOK = {
"1.1 Simple Spectroscopic Experiment": "تجربة الطيّفية البسيطة",
"1.2 Electromagnetic Spectrum": "الطيف الكهرومغناطيسي",
"1.3 Regions of the Electromagnetic Spectrum": "نطاقات الطيف الكهرومغناطيسي",
"1.4 Interaction Between Radiation and Matter": "التفاعل بين الإشعاع والمادة",
"1.5 Energy unit in Spectroscopy": "وحدة الطاقة في الطيفية",
"1.6 Degrees of Freedom — Types of Molecular Energies": "درجات الحرية — أنواع طاقات الجزيء",
"1.6.1 Experimental Absorption, Excitation and Luminescence Spectra": "أطياف الامتصاص والتحفيز والتوهّج التجريبية",
"1.7.1 Natural Line Width → Intrinsic due to finite state lifetimes": "العرض الطبيعي للخط → داخلي بسبب أعمار حالات محدودة",
"1.7.2 Collision (Pressure) Broadening → Dominate at high pressure": "التوسّع بالتصادم (الضغط) → يسود عند الضغط العالي",
"1.7.3 Doppler Broadening → Dominate at high temperature": "توسّع دوبلر → يسود عند الحرارة العالية",
"1.7.4 Saturation (Power) Broadening → Dominate at high intense radiation": "التوسّع بالتشبع (القدرة) → يسود عند الإشعاع شديد الشدّة",
"1.8.1 Einstein's Coefficients": "معاملات أينشتاين",
"1.9 Principle of Lasers": "مبدأ الليزر",
"1.9.1 Ruby Laser — Al₂O₃:Cr³⁺": "ليزر الياقوت — Al₂O₃:Cr³⁺",
"1.11 The Wave Nature of Matter and De Broglie Wavelength": "الطبيعة الموجية للمادة وطول موجة دي بروي",
"1.11.1 Waves or Particles?": "موجات أم جسيمات؟",
"1.11.2 Wave-Particle Duality · Ionizing Radiation · EM Radiation and Temperature": "ازدواجية الموجة-الجسيم · الإشعاع المؤيّن · الإشعاع الكهرومغناطيسي والحرارة",
"1.12 The Uncertainty Principle": "مبدأ عدم اليقين",
"1.12.1 Uncertainty as a Fundamental Law": "عدم اليقين كقانون أساسي",
"1.13 Postulates of Quantum Mechanics": " المسلمات الأساسية للميكانيكا الكمّية".strip(),
"Free Particles": "الجسيمات الحرة",
"Particle in a Box": "جسيم في صندوق",
"Free-Electron Model (FEM) — 1,3-Butadiene": "نموذج الإلكترون الحر (FEM) — 1,3-بيوتاديين",
"The Bohr Atom": "ذرة بور",
"Quantum Mechanics of Hydrogen-Like Atoms": "ميكانيكا الكمّ للذرات الشبيهة بالهيدروجين",
"1.16 Radiative vs Non-Radiative Processes": "العمليات الإشعاعية مقابل غير الإشعاعية",
"1.17 Examples and Applications": "أمثلة وتطبيقات",
"1.18 Intensity of Spectral Lines": "شدّة الخطوط الطيفية",
"2.1 Introduction": "مقدّمة",
"2.2 Classical Description of Rotation": "الوصف الكلاسيكي للدوران",
"2.3 The Rotational Hamiltonian: Eigenvalues and Eigenvectors": "هاميلتون الدوران: القيم الذاتية والمتجهات الذاتية",
"2.4 Rotational Wavefunctions": "الدوال الموجية الدورانية",
"2.5 Rotational Transitions and Selection Rule": "الانتقالات الدورانية وقاعدة الاختيار",
"2.6 Intensity of Rotational Lines": "شدّة الخطوط الدورانية",
"2.7.1 Determination of Bond Length": "تحديد طول الرابطة",
"2.7.2 Isotope Effect in Rotational Spectra": "أثر النظائر في الأطياف الدورانية",
"2.8 Non-Rigid Rotator and Centrifugal Distortion": "الدورّان غير الصلب والتشوّه الطردي",
"Calculate Number of Vibrational Modes": "حساب عدد الأنماط الاهتزازية",
"3.3 Energetics of Diatomic Molecule": "طاقة الجزيء الثنائي",
"3.4 Simple Harmonic Oscillator": "المذبذب التوافقي البسيط",
"3.5 Interaction with Electromagnetic Radiation": "التفاعل مع الإشعاع الكهرومغناطيسي",
"3.6 Applications · Symmetry Requirements": "تطبيقات · متطلّبات التناظر",
"3.7 Anharmonic Oscillator": "المذبذب غير التوافقي",
"3.8 Bands": "الأشرطة",
"3.9 Isotope Effects in Vibrational Spectroscopy": "تأثير النظائر في الطيفية الاهتزازية",
"3.10 Diatomics · 3.11 Normal Modes": "ثنائيات الذرات · الأنماط الطبيعية",
"3.12 Calculating Frequencies of Normal Modes": "حساب ترددات الأنماط الطبيعية",
"3.13 Effects on Experimental Results": "أثر ذلك على النتائج التجريبية",
"3.14 Applications": "تطبيقات",
"3.15 Infrared Spectroscopy": "الطيفية تحت الحمراء",
"3.16 Instrument": "الجهاز",
"3.17 Absorption Spectroscopy": "طيفية الامتصاص",
"3.18 Theory of IR": "نظرية الأشعة تحت الحمراء",
"3.19 Region of IR": "نطاق الأشعة تحت الحمراء",
"3.20 Applications": "تطبيقات",
"3.21 Rovibrational Spectroscopy": "الطيفية الاهتزازية-الدورانية",
"3.22 Branches": "الأغصان",
"3.23 Spectra": "الأطياف",
}

# ---------------------------------------------------------------- EXAM h3 --
# exact <h3> inner text -> arabic topic (english tail kept in parentheses)
E = {
# ---- final (49)
"الفاينل · س1 · Molecular spectroscopy study": "دراسة الطيفية الجزيئية",
"الفاينل · س2 · Speed of EM waves in vacuum": "سرعة الموجات الكهرومغناطيسية في الفراغ",
"الفاينل · س3 · Quantization in spectroscopy": "التكميم في الطيفية",
"الفاينل · س4 · Definition of wavenumber": "تعريف العدد الموجي",
"الفاينل · س5 · Conjugation and absorption maximum": "التجانس وأقصى امتصاص",
"الفاينل · س6 · UV-Vis studies": "دراسات فوق البنفسجي-المرئي UV-Vis",
"الفاينل · س7 · Multiplicity of a free radical": "تعددية التشتّت للجسيم الحر",
"الفاينل · س8 · Heisenberg uncertainty": "مبدأ عدم اليقين لهيزنبرغ",
"الفاينل · س9 · Wavelength from frequency": "حساب الطول الموجي من التردد",
"الفاينل · س10 · Fields of EM radiation": "مجالات الإشعاع الكهرومغناطيسي",
"الفاينل · س11 · Shortest wavelength": "أقصر طول موجي",
"الفاينل · س12 · Energy of emitted photon": "طاقة الفوتون المنبعث",
"الفاينل · س13 · Thermal energy at 25 °C": "الطاقة الحرارية عند 25 °C",
"الفاينل · س14 · First overtone": "الأوفرتون الأول",
"الفاينل · س15 · Microwave inactive molecule": "جزيء لا يتفاعل مع الميكروويف",
"الفاينل · س16 · Condition for laser action": "شرط عمل الليزر",
"الفاينل · س17 · Ruby laser wavelength": "طول موجة ليزر الياقوت",
"الفاينل · س18 · Harmonic selection rule": "قاعدة الاختيار التوافقية",
"الفاينل · س19 · Level spacing in harmonic oscillator": "تباعد المستويات في المذبذب التوافقي",
"الفاينل · س20 · de Broglie at half speed of light": "طول موجة دي بروي عند نصف سرعة الضوء",
"الفاينل · س21 · Bragg interplanar spacing": "التباعد الشبكي حسب قانون براغ",
"الفاينل · س22 · Non-radiative process": "العملية غير الإشعاعية",
"الفاينل · س23 · FWHM stands for": "العرض الكامل عند نصف القمة FWHM",
"الفاينل · س24 · SF₆ rotator type": "نوع دورّان SF₆",
"الفاينل · س25 · Rotational levels vs moment of inertia": "المستويات الدورانية مقابل عزم القصور",
"الفاينل · س26 · Degeneracy of first excited rotational level": "تدهور المستوى الدوراني المتحفّز الأول",
"الفاينل · س27 · Vibrational frequency of CO": "التردد الاهتزازي لـ CO",
"الفاينل · س28 · Bond length of CO from first rotational line": "طول رابطة CO من الخط الدوراني الأول",
"الفاينل · س29 · Non-rigid rotator levels": "مستويات الدورّان غير الصلب",
"الفاينل · س30 · Collision broadening dominates": "سلطة التوسّع بالتصادم",
"الفاينل · س31 · H₂ stretching IR activity": "نشاط تمدّد H₂ في الأشعة تحت الحمراء",
"الفاينل · س32 · Anharmonic level spacing": "تباعد مستويات المذبذب غير التوافقي",
"الفاينل · س33 · Most intense IR band": "الشريط الأشدّ في الأشعة تحت الحمراء",
"الفاينل · س34 · Optical processes: stimulated emission": "العمليات الضوئية: الانبعاث المحفّز",
"الفاينل · س35 · Hot bands initial level": "المستوى الابتدائي للأشرطة الساخنة",
"الفاينل · س36 · ZPE classically": "طاقة النقطة الصفرية كلاسيكيًا",
"الفاينل · س37 · ZPE of anharmonic oscillator": "طاقة النقطة الصفرية للمذبذب غير التوافقي",
"الفاينل · س38 · Phosphorescence spin change": "تغيّر السبين في الفسفورسنس",
"الفاينل · س39 · Bond strength vs frequency": "قوة الرابطة مقابل التردد",
"الفاينل · س40 · Condition for strong absorption": "شرط الامتصاص القوي",
"الفاينل · II(أ) · Degrees of freedom of H₂O": "درجات حرية جزيء الماء H₂O",
"الفاينل · II(ب) · Identify the two shown normal modes": "تحديد النمطين الاهتزازيين المعروضين",
"الفاينل · II(ج) · The missing normal mode": "النمط الاهتزازي الناقص",
"الفاينل · II(د) · D₂O wavenumber from H₂O": "العدد الموجي لـ D₂O من H₂O",
"الفاينل · III(أ) · Function of a mass spectrometer": "وظيفة جهاز الطيف الكتلي",
"الفاينل · III(ب) · Ionization in mass spectrometry": "التأيّن في الطيف الكتلي",
"الفاينل · III(ج) · Purpose of the monochromator": "وظيفة المونوكروماتور",
"الفاينل · III(د) · Purpose of the goniometer": "وظيفة الجونيومتر",
"الفاينل · III(هـ) · Rotational spectroscopy in liquids/solids": "الطيفية الدورانية في السوائل والصلبة",
# ---- bank (30 + 14 singles)
"بنك · س1 · Energy of EM radiation": "طاقة الإشعاع الكهرومغناطيسي",
"بنك · س2 · Wavenumber of 500 nm": "العدد الموجي لطول موجي 500 nm",
"بنك · س3 · Why translational energy is not quantized": "لماذا طاقة الترجمة غير مكمّمة",
"بنك · س4 · Line width from lifetime": "عرض الخط من عمر الحالة",
"بنك · س5 · Line width for τ = 10⁻⁷ s": "عرض الخط عند τ = 10⁻⁷ s",
"بنك · س6 · Intensity of focused laser beam": "شدّة حزمة الليزر المركّزة",
"بنك · س7 · Two in-phase photons emitted": "انبعاث فوتونين متزامنين",
"بنك · س8 · Einstein A/B ratio": "نسبة أينشتاين A/B",
"بنك · س9 · Ratio of spontaneous to stimulated rate": "نسبة الانتقال التلقائي إلى المحفّز",
"بنك · س10 · Amplification condition": "شرط التضخيم (الانعكاس السكاني)",
"بنك · س11 · AFM vs STM": "المسح الذري الميكانيكي AFM مقابل المسح النفّاذ STM",
"بنك · س12 · Transition energy from populations": "طاقة الانتقال من توزيعات المستويات",
"بنك · س13 · Potential shifted by constant": "إزاحة الجهد بثابت",
"بنك · س14 · Photoelectron velocity": "سرعة الإلكترون الضوئي",
"بنك · س15 · Compton shift at 90°": "إزاحة كومبتون عند 90°",
"بنك · س16 · Energy of 1D harmonic oscillator ground state": "طاقة أرض المذبذب التوافقي أحادي البعد",
"بنك · س17 · de Broglie wavelength at 100 eV": "طول موجة دي بروي عند 100 eV",
"بنك · س18 · Why de Broglie is unobserved daily": "لماذا لا نلاحظ أثر دي بروي في حياتنا اليومية",
"بنك · س19 · Conjugation length and J states": "طول التجانس وحالات J",
"بنك · س20 · ⟨p²⟩ in a particle in a box": "القيمة ⟨p²⟩ لجسيم في صندوق",
"بنك · س21 · Acceptable wave function": "الدالة الموجية المقبولة",
"بنك · س22 · Time-independent Schrödinger equation": "معادلة شرودرغير المستقلة عن الزمن",
"بنك · س23 · Region vs absorption phenomenon": "النطاق الطيفي مقابل ظاهرة الامتصاص",
"بنك · س24 · Normalization constant": " الثابت التطبيع".strip(),
"بنك · س25 · Stationary state statement": "عبارة الحالة الثابتة",
"بنك · س26 · Which equation contains V(r)": "أي معادلة تتضمّن جهد الجذب V(r)",
"بنك · س27 · Binding energy at n = 5": "طاقة الربط عند n = 5",
"بنك · س28 · Positronium": " البوزيترونيوم".strip(),
"بنك · س29 · Not-allowed quantum numbers": "الأعداد الكمّية غير المسموحة",
"بنك · س30 · Φ equation for spherically symmetric potential": "معادلة Φ للجهد كروي التماثل",
"منفرد · طبيعي · Origin of natural broadening": "أصل التوسّع الطبيعي",
"منفرد · |Ψ|² meaning": "معنى |Ψ|²",
"منفرد · Photon energy on relaxation": "طاقة الفوتون عند الارتخاء",
"منفرد · What spectroscopy does to molecules": "ماذا تفعل الطيفية بالجزيئات",
"منفرد · Wavelength from c and ν": "الطول الموجي من c و ν",
"منفرد · Expectation value formula": "صيغة القيمة المتوقّعة",
"منفرد · Why only specific frequencies": "لماذا تردّات محدّدة فقط",
"منفرد · Maxwell's EM radiation": "الإشعاع الكهرومغناطيسي لماكسويل",
"منفرد · IR region for vibrations": "نطاق الأشعة تحت الحمراء للاهتزازات",
"منفرد · Spontaneous rate vs frequency": "معدل الانتقال التلقائي مقابل التردد",
"منفرد · Definition of a spectrum": "تعريف الطيف",
"منفرد · Time-dependent Schrödinger equation": "معادلة شرودرغير الزمانية",
"منفرد · FWHM full form": "الصيغة الكاملة لـ FWHM",
"منفرد · Necessary condition for lasers": "الشرط اللازم للّيزر",
# ---- midterms: written (11)
"مكتوب · س1 · Experiment proving wave nature of matter": "التجربة التي تثبت الطبيعة الموجية للمادة",
"مكتوب · س2 · First postulate &amp; meanings": "المسلمة الأولى ومعناها",
"مكتوب · س3 · Born–Oppenheimer approximation": "تقريب بورن-أوبنهايمر",
"مكتوب · س4 · Einstein A &amp; B — why LASER is harder than MASER": "معاملاء أينشتاين A وB — لماذا LASER أصعب من MASER",
"مكتوب · س5 · Rayleigh vs Raman · Fluorescence vs Phosphorescence": "رايلي مقابل رامان · الفلوورسنس مقابل الفسفورسنس",
"مكتوب · س6 · Particle in a 1D box": "جسيم في صندوق أحادي البعد",
"مكتوب · س7 · FWHM and dominant broadening": "العرض الكامل عند نصف القمة FWHM والتوسّع السائد",
"مكتوب · س8 · Hydrogen atom treatment": "معالجة ذرة الهيدروجين",
"مكتوب · س9 · Boltzmann distribution": "توزيع بولتزمان",
"مكتوب · س10 · Quantum tunnelling": "النفاذ الكمّي",
"مكتوب · س11 · EMR range ↔ technique matching": "مطابقة نطاق الإشعاع بالتقنية الطيفية",
# ---- QC1 (15)
"QC1 · س1 · Wavefunction must be complex?": "هل يجب أن تكون الدالة الموجية مركّبة؟",
"QC1 · س2 · Definition of Quantum Chemistry": "تعريف الكيمياء الكمّية",
"QC1 · س3 · Wave number definition": "تعريف العدد الموجي",
"QC1 · س4 · ψ*ψ product": "جداء ψ*ψ",
"QC1 · س5 · Stationary states": "الحالات الثابتة",
"QC1 · س6 · Nodes of the first excited box state": "عقد المستوى الأول المتحفّز في الصندوق",
"QC1 · س7 · Eigenvalue of kinetic operator": "القيمة الذاتية لمعامل الطاقة الحركية",
"QC1 · س8 · Tunneling statement": "عبارة النفاذ الكمّي",
"QC1 · س9 · Square root operator": "معامل الجذر التربيعي",
"QC1 · س10 · Free particle states": "حالات الجسيم الحر",
"QC1 · س11 · A tan(x) acceptable?": "هل الدالة tan(x) مقبولة؟",
"QC1 · س12 · Uncertainty in momentum (4 marks)": "عدم اليقين في الزخم (4 درجات)",
"QC1 · س13 · Commutator [p_x², x]": "مقطّع التبادل [p_x², x]",
"QC1 · س14 · Operator with Af(x) = 0": "المعامل الذي يعطي Af(x) = 0",
"QC1 · س15 · UV photons vs bond energy": "فوتونات فوق البنفسجية مقابل طاقة الرابطة",
# ---- QC example (24)
"QC · س1 · True/False set": "مجموعة صح/خطأ",
"QC · س2 · Eigenvalue of d/dx": "القيمة الذاتية لـ d/dx",
"QC · س3 · HO wavefunction n = 1": "الدالة الموجية للمذبذب التوافقي n = 1",
"QC · س4 · Linear operator": "المعامل الخطي",
"QC · س5 · Eigenfunctions of d²/dx²": "الدوال الذاتية لـ d²/dx²",
"QC · س6 · Valid probability density": "كثافة الاحتمال الصالحة",
"QC · س7 · Particle in box statements": "عبارات جسيم في صندوق",
"QC · س8 · Normalization of e^(−x)": "تطبيع الدالة e^(−x)",
"QC · س9 · Aψ = aψ": "شرط القيمة الذاتية Aψ = aψ",
"QC · س10 · Energy of IR photon 1064 nm": "طاقة فوتون تحت الحمراء عند 1064 nm",
"QC · س11 · Commutator [x, p_x]": "مقطّع التبادل [x, p_x]",
"QC · س12 · Degeneracy in a 3D cubic box": "التدهور في صندوق مكعّب ثلاثي الأبعاد",
"QC · س13 · Zero-point energy of ¹H³⁵Cl": "طاقة النقطة الصفرية لـ ¹H³⁵Cl",
"QC · س14 · Even function": "الدالة الزوجية",
"QC · س15 · Nodal surfaces of (2,1,1)": "الأسطح العقدية للحالة (2,1,1)",
"QC · س16 · de Broglie at speed of light": "دي بروي عند سرعة الضوء",
"QC · س17 · Mole of UV photons vs bond energy": "مول من فوتونات فوق البنفسجية مقابل طاقة الرابطة",
"QC · س18 · HO ground-state energy": "طاقة أرض المذبذب التوافقي",
"QC · س19 · Operator x² d/dx on x³": "عمل المعامل x² d/dx على x³",
"QC · س20 · Commutator [d²/dx², x²]": "مقطّع التبادل [d²/dx², x²]",
"QC · س21 · Commutator [p_x², x]": "مقطّع التبادل [p_x², x]",
"QC · س22 · Operator annihilating sin(x)": "المعامل المُعدِم لـ sin(x)",
"QC · س23 · Ground state of particle in a box": "الحالة الأرضية لجسيم في صندوق",
"QC · س24 · Eigenfunctions of −ℏ²/2m d²/dx²": "الدوال الذاتية لـ −ℏ²/2m d²/dx²",
# ---- Google Forms (26)
"Forms · س5 · Basis of spectroscopy": "أساس الطيفية",
"Forms · س6 · Same speed, different energy": "نفس السرعة، طاقة مختلفة",
"Forms · س7 · Technique for bonding structure": "تقنية دراسة بنية الروابط",
"Forms · س8 · Acceptable wavefunction": "الدالة الموجية المقبولة",
"Forms · س9 · Not eigenfunction of KE operator": "ليست ذاتية لمعامل الطاقة الحركية",
"Forms · س10 · Boltzmann ratio at 5800 K": "نسبة بولتزمان عند 5800 K",
"Forms · س11 · Probability density statement": "عبارة كثافة الاحتمال",
"Forms · س12 · Highest-energy emission transition": "انتقال الانبعاث الأعلى طاقة",
"Forms · س13 · Core electrons studied by": "دراسة إلكترونات القشرة بـ",
"Forms · س14 · Rotational levels technique": "تقنية دراسة المستويات الدورانية",
"Forms · س15 · Photoelectric: λ vs KE": "الكهروضوئية: الطول الموجي λ مقابل الطاقة الحركية",
"Forms · س16 · Not a QM postulate": "ليس من مسلمات الميكانيكا الكمّية",
"Forms · س17 · Not acceptable wavefunction": "دالة موجية غير مقبولة",
"Forms · س18 · Best for crystal structure": "الأفضل لدراسة بنية البلورة",
"Forms · س19 · Double λ → photon energy": "مضاعفة الطول الموجي λ → طاقة الفوتون",
"Forms · س20 · IR studies": "ماذا تدرس الأشعة تحت الحمراء",
"Forms · س21 · Wavenumber definition": "تعريف العدد الموجي",
"Forms · س22 · Bohr radius vs n": "نصف قطر بور مقابل العدد الكمّي n",
"Forms · س23 · Time evolution": "التطوّر الزمني",
"Forms · س24 · Collapse of the wavefunction": "انهيار الدالة الموجية",
"Forms · س25 · Hamiltonian is the operator of": "الهاميلتون هو معامل",
"Forms · س26 · Meaning of |ψ|²": "معنى |ψ|²",
"Forms · س27 · Not a postulate (uncertainty)": "ليست مسلمة (عدم اليقين)",
"Forms · س28 · Violet fails → red?": "هل ينجح الأحمر إذا فشل البنفسجي؟",
"Forms · س29 · Wien's law shift": "انزياح قانون فين",
"Forms · س30 · Electron velocity (work function 5.00 eV)": "سرعة الإلكترون (وظيفة شغل 5.00 eV)",
}
# singles with awkward structure: full new arabic part (incl. prefix) + english tail
SINGLES_FULL = {
"منفرد · طبيعي · Origin of natural broadening": ("منفرد · أصل التوسّع الطبيعي", "Origin of natural broadening"),
"منفرد · |Ψ|² meaning": ("منفرد · معنى |Ψ|²", "Meaning of |Ψ|²"),
}

# ---------------------------------------------------------------- transforms
def transform_exam_h3(inner: str) -> str | None:
    if inner in SINGLES_FULL:
        ar_part, en = SINGLES_FULL[inner]
        return f'{ar_span(ar_part)} {bdi_en(en)}'
    if inner in E:
        ar = E[inner]
        prefix, en = inner.rsplit(" · ", 1)
        return f'{ar_span(prefix + " · " + ar)} {bdi_en(en)}'
    return None

BOOK_RE = re.compile(r'<h3 class="engtitle en" dir="ltr" lang="en"([^>]*)>(.*?)</h3>')

def transform_book(m):
    style, title = m.group(1), m.group(2)
    ar = BOOK.get(title)
    if ar is None:
        return m.group(0)  # leave untouched (report separately)
    return (f'<h3 class="sect-title" dir="rtl" lang="ar"{style}>'
            f'{ar_span(ar)} {bdi_en(title)}</h3>')

# ---- options -------------------------------------------------------------
OPT_EN = re.compile(r'\((a|b|c|d|e)\)')
OPT_AR = re.compile(r'\((هـ|ه|أ|ب|ج|د)\)')

def split_options(text: str, rx):
    first = rx.search(text)
    if not first:
        return None
    head = text[:first.start()].rstrip()
    rest = text[first.start():].rstrip()
    segs = rx.split(rest)  # [ "", marker, body, marker, body, ... ]
    if segs and segs[0] == "":
        segs = segs[1:]
    # rebuild pairs
    parts = []
    i = 0
    while i < len(segs):
        marker = segs[i]
        body = segs[i + 1] if i + 1 < len(segs) else ""
        parts.append(f'<span class="opt">({marker}){body.strip()}</span>')
        i += 2
    if not parts:
        return None
    out = head + ("<br>" if head else "") + "".join(parts)
    return out

TF_EN = re.compile(r'\s*\((True\s*/\s*False)\)')
TF_AR = re.compile(r'\s*\((صحيح\s*/\s*خطأ)\)')

def tf_line(text, rx):
    return rx.sub(lambda m: f'<br><span class="tf">({m.group(1)})</span>', text)

# ---- bdi LTR wrap for Arabic text nodes ----------------------------------
TAG_SPLIT = re.compile(r'(<[^>]+>)')
RUN = re.compile(
    r'[A-Za-z0-9Ͱ-Ͽ -⁯⸀-⹿'
    r'⁻⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉'
    r'°%×÷=+*/^|()\[\]<>~.,;:\-–—→↔−'
    r'ℏ⟨⟩√∫∑∏≈≤≥≠∞'
    r'\s]{2,}'
)

def wrap_ltr(text: str) -> str:
    # text = a text node (no tags). Wrap ASCII/Greek/math runs in <bdi dir=ltr>.
    out = []
    pos = 0
    for m in RUN.finditer(text):
        run = m.group(0)
        stripped = run.strip()
        # must contain a letter/digit (latin, greek, or number)
        if not re.search(r'[A-Za-z0-9Ͱ-Ͽ]', stripped):
            continue
        if len(stripped) < 2:
            continue
        # skip pure punctuation runs
        if not re.search(r'[A-Za-z0-9Ͱ-Ͽ]', stripped):
            continue
        out.append(text[pos:m.start()])
        # preserve leading/trailing spaces outside bdi
        lead = run[: len(run) - len(run.lstrip())]
        trail = run[len(run.rstrip()):]
        out.append(lead + f'<bdi dir="ltr">{stripped}</bdi>' + trail)
        pos = m.end()
    out.append(text[pos:])
    return "".join(out)

def process_text_nodes(html: str, fn) -> str:
    parts = TAG_SPLIT.split(html)
    for i in range(0, len(parts), 2):  # even indices = text nodes
        parts[i] = fn(parts[i])
    return "".join(parts)

# ---------------------------------------------------------------- run -----
stats = {"book_h3": 0, "book_miss": [], "exam_h3": 0, "exam_miss": [],
         "en_opts": 0, "ar_opts": 0, "tf": 0, "bdi_wraps": 0}

def wrap_counting(t):
    n = t.count("<bdi dir=\"ltr\">")
    stats["bdi_wraps"] += n
    return t

# ---- book parts ----------------------------------------------------------
for f in sorted(PARTS.glob("*.html")):
    if f.name[:2] in ("02", "03", "04", "05", "06", "07", "08", "09", "10",
                      "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"):
        s = f.read_text(encoding="utf-8")
        before = s
        def repl(m):
            title = m.group(2)
            if title in BOOK:
                stats["book_h3"] += 1
                return transform_book(m)
            stats["book_miss"].append((f.name, title))
            return m.group(0)
        s = BOOK_RE.sub(repl, s)
        if s != before:
            f.write_text(s, encoding="utf-8")

# ---- exam parts ----------------------------------------------------------
for name in ("21-final-exam.html", "22-mcq-bank.html", "23-midterms.html"):
    f = PARTS / name
    s = f.read_text(encoding="utf-8")

    # 1) h3 translations
    def h3_repl(m):
        inner = m.group(1)
        new = transform_exam_h3(inner)
        if new:
            stats["exam_h3"] += 1
            return f"<h3>{new}</h3>"
        stats["exam_miss"].append((name, inner))
        return m.group(0)
    s = re.sub(r'<h3>(.*?)</h3>', h3_repl, s, flags=re.S)

    # 2) options in question divs
    def en_repl(m):
        body = m.group(1)
        if OPT_EN.search(body):
            new = split_options(body, OPT_EN)
            if new:
                stats["en_opts"] += 1
                body = new
        body = tf_line(body, TF_EN)
        return f'<div class="en" dir="ltr" lang="en">{body}</div>'
    s = re.sub(r'<div class="en" dir="ltr" lang="en">(.*?)</div>', en_repl, s, flags=re.S)

    def ar_repl(m):
        attrs, body = m.group(1), m.group(2)
        rx = OPT_AR if OPT_AR.search(body) else OPT_EN
        if rx.search(body):
            new = split_options(body, rx)
            if new:
                stats["ar_opts"] += 1
                body = new
        body = tf_line(body, TF_AR)
        return f'<div class="question-ar"{attrs}>{body}</div>'
    s = re.sub(r'<div class="question-ar"([^>]*)>(.*?)</div>', ar_repl, s, flags=re.S)

    # 3) bdi LTR wrap inside question-ar + answer-ar text nodes
    def wrap_block(m):
        head, body = m.group(1), m.group(2)
        body = process_text_nodes(body, wrap_counting)
        return head + body + "</div>"
    s = re.sub(r'(<div class="question-ar"[^>]*>)(.*?)</div>', wrap_block, s, flags=re.S)
    s = re.sub(r'(<div class="answer-ar[^"]*"[^>]*>)(.*?)</div>', wrap_block, s, flags=re.S)

    f.write_text(s, encoding="utf-8")

# ---------------------------------------------------------------- report ---
print("book h3 translated:", stats["book_h3"])
print("book h3 MISSING:", stats["book_miss"])
left = []
for f in sorted(PARTS.glob("*.html")):
    for m in re.finditer(r'<h3 class="engtitle[^>]*>([^<]*)', f.read_text(encoding="utf-8")):
        left.append((f.name, m.group(1)))
print("book h3 STILL english-only:", left)
print("exam h3 translated:", stats["exam_h3"])
print("exam h3 MISSING:", stats["exam_miss"])
print("en option blocks:", stats["en_opts"], "| ar option blocks:", stats["ar_opts"])
print("bdi wraps added:", stats["bdi_wraps"])
