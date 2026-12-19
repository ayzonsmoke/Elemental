# Elemental

**[Open Elemental · Interactive periodic table](https://ayzonsmoke.github.io/Elemental/)**

Explore all 118 elements, search for ions and isotopes, and compare bonding and periodic trends for AQA A-level Chemistry.

To use the app offline, download and extract the repository, then open `index.html` in a browser. Only the external reading links need an internet connection.

## Use

- Search by symbol, name, atomic number or the displayed relative atomic mass. Try Mg, 12, 24.3, Mg-25 or 25Mg. Numbers check atomic number first. Mass no. shows all indexed isotope matches, including Ar-40, K-40 and Ca-40 for 40.
- Click a period, group or family to isolate it. Combine filters and change group numbering under Filters. The colour menu can show physical properties. Choose **Isolate results** on a desktop or **List view** on a phone to see only the matches. Use arrow keys to move between tiles.
- Search for `25Mg2+`, `³⁷Cl⁻` or `Fe3+` to set the charge and count particles. The shell diagram updates for the listed common ions. Other charges give counts only.
- Type `Mg + Cl` to compare any pair by symbol. Recognised formulae such as `MgCl2` and `H2O` also open comparisons. Formula searches are case-sensitive and limited to examples in the app.
- Click an element for shell structure, electron configuration, oxidation states, physical properties and the isotope and ion counter. Compare opens with the chosen element in the first slot. Click either slot to replace it.
- Trends covers two periods and three groups. Practice offers five questions per round with immediate explanations and retries. The theme is remembered when local storage is available.

## Data and scope

- The table uses rounded AQA-style exam values through Rg. See the [AQA data booklet](https://store.aqa.org.uk/resources/chemistry/AQA-7405-SDB.PDF) and [IUPAC periodic table](https://iupac.org/what-we-do/periodic-table-of-elements/). Square brackets are representative isotope mass numbers. Use your exam paper's data in calculations.
- [RSC element records](https://periodic-table.rsc.org/) provide physical data, Pauling electronegativities and configurations. Some heavy-element values are estimated. Missing properties are kept blank. The covalent radius is in pm, temperatures in °C and first ionisation energies in kJ per mole. [Element index](https://en.wikipedia.org/wiki/List_of_chemical_elements) for names and symbols.
- [NIST](https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?all=all) provides an isotope selection, supplemented by the bracketed reference examples. There are 357 entries. Many short-lived nuclides are absent.
- [Physical chemistry](https://www.aqa.org.uk/subjects/chemistry/a-level/chemistry-7405/specification/subject-content/physical-chemistry) and [inorganic chemistry](https://www.aqa.org.uk/subjects/chemistry/a-level/chemistry-7405/specification/subject-content/inorganic-chemistry) inform the teaching notes. See also [Chemguide on polarisation](https://www.chemguide.co.uk/atoms/bonding/electroneg.html) and [Period 3](https://www.chemguide.co.uk/inorganic/period3/elementsphys.html).
- Bonding is a teaching model. Named examples take priority, followed by simple charge balancing for common salts and cautious generalisations. The tool does not establish whether a reaction occurs. Other formulae, oxidation states, allotropes and phases may give different results.

- Further references cover [aluminium chloride in different phases](https://www.chemguide.co.uk/inorganic/period3/chlorides.html) and [4s and 3d electrons](https://www.chemguide.co.uk/atoms/properties/3d4sproblem.html).

## Development

No build step or runtime dependencies. Run `node test.cjs` for chemistry checks and `node bundle.cjs` to refresh the root entry point from `dist/index.html` and create the offline `Elemental.html`. Optional UI tests require playwright-core and installed Chrome. Run `node browser-test.cjs` or `node browser-test.cjs Elemental.html` from this folder.
