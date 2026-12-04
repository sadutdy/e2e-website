/* Enquiry box: collects the requirement, then hands it to the team on WhatsApp. No login. */
(function () {
  /* Google Apps Script web app address. While empty, nothing is saved and requests go by WhatsApp only. */
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwcsUFxuTHk-RtujvVHdudbDit65q6QD0FENVWpb0A4Pc95Th-2LjvQgmuR0SL9mLVl/exec";

  function reference() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); };
    return "E2E-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + Math.floor(1000 + Math.random() * 9000);
  }

  /* Resolves true only when the sheet confirms the row was saved. text/plain avoids a CORS preflight. */
  function save(data) {
    if (!ENDPOINT) return Promise.resolve(false);
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 30000);
    data.source = src();
    return fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data), signal: stop.signal, keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (r) { return r.ok === true; })
      .catch(function () { return false; })
      .finally(function () { clearTimeout(timer); });
  }

  var f =function (name, label, type, extra) { return Object.assign({ name: name, label: label, type: type || "text" }, extra || {}); };
  var req = { required: true };
  var sel = function (name, label, options) { return f(name, label, "select", { options: options }); };
  var num = function (name, label, value, min) { return f(name, label, "number", { value: value, min: min, max: 99, required: true }); };

  var TABS = [
    { id: "flights", label: "Flights", icon: "✈️", fields: [
      sel("trip", "Trip", ["One way", "Return"]),
      f("from", "From", "text", { required: true, placeholder: "City or airport" }),
      f("to", "To", "text", { required: true, placeholder: "City or airport" }),
      f("date", "Departure", "date", req),
      f("return", "Return", "date", { required: true, returnOnly: true }),
      num("adults", "Adults", 1, 1), num("children", "Children", 0, 0),
      sel("class", "Class", ["Economy", "Business"])] },
    { id: "packages", label: "Holiday Packages", icon: "🌴", fields: [
      f("destination", "Destination", "text", { required: true, placeholder: "Wayanad, Kashmir, Dubai…", value: "Wayanad" }),
      f("date", "Travel date", "date", req),
      num("nights", "Nights", 2, 1), num("adults", "Adults", 2, 1), num("children", "Children", 0, 0),
      sel("budget", "Budget", ["Not sure", "Economy", "Comfort", "Premium"])] },
    { id: "visa", label: "Visa", icon: "🛂", fields: [
      f("country", "Country", "text", { required: true, placeholder: "Where do you want to go?" }),
      sel("visa", "Visa type", ["Tourist", "Visit", "Work", "Student", "Other"]),
      f("month", "Travel month", "month"),
      num("applicants", "Applicants", 1, 1),
      sel("passport", "Passport", ["I have a valid passport", "Need a new passport", "Need renewal"])] },
    { id: "trains", label: "Trains", icon: "🚆", fields: [
      f("from", "From", "text", req), f("to", "To", "text", req), f("date", "Journey date", "date", req),
      num("passengers", "Passengers", 1, 1),
      sel("class", "Class", ["Sleeper", "3A", "2A", "1A", "Chair car"]),
      sel("quota", "Quota", ["General", "Tatkal"])] },
    { id: "buses", label: "Buses", icon: "🚌", fields: [
      f("from", "From", "text", req), f("to", "To", "text", req), f("date", "Journey date", "date", req),
      num("passengers", "Passengers", 1, 1),
      sel("seat", "Bus type", ["Any", "AC sleeper", "AC seater", "Non-AC"])] },
    { id: "hotels", label: "Hotels & Resorts", icon: "🏨", fields: [
      f("place", "Place", "text", { required: true, value: "Wayanad" }),
      f("date", "Check-in", "date", req), f("checkout", "Check-out", "date", req),
      num("guests", "Guests", 2, 1), num("rooms", "Rooms", 1, 1),
      sel("stay", "Stay type", ["Any", "Resort", "Pool villa", "Homestay", "Hotel"])] },
    { id: "cabs", label: "Cabs", icon: "🚕", fields: [
      f("pickup", "Pickup", "text", req), f("drop", "Drop", "text", req), f("date", "Date", "date", req),
      f("time", "Pickup time", "time"), num("passengers", "Passengers", 2, 1),
      sel("vehicle", "Vehicle", ["Any", "Sedan", "SUV", "Tempo Traveller"])] }
  ];

  var tabs = document.getElementById("qtabs"), form = document.getElementById("quote"),
      box = document.getElementById("qfields"), done = document.getElementById("qdone"), cur = TABS[0];

  function pad(n) { return String(n).padStart(2, "0"); }
  var now = new Date(), today = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());

  function el(tag, props) { return Object.assign(document.createElement(tag), props || {}); }

  function field(d) {
    var label = el("label", { className: "qf" });
    label.appendChild(el("span", { textContent: d.label }));
    var input;
    if (d.type === "select") {
      input = el("select");
      d.options.forEach(function (o) { input.appendChild(el("option", { textContent: o })); });
    } else {
      input = el("input", { type: d.type });
      if (d.placeholder) input.placeholder = d.placeholder;
      if (d.value !== undefined) input.value = d.value;
      if (d.type === "number") { input.min = d.min; input.max = d.max; input.inputMode = "numeric"; }
      if (d.type === "date") input.min = today;
      if (d.type === "month") input.min = today.slice(0, 7);
    }
    input.name = d.name;
    input.required = !!d.required;
    label.appendChild(input);
    if (d.returnOnly) { label.dataset.returnOnly = "1"; }
    return label;
  }

  function syncDates() {
    var trip = box.querySelector('[name="trip"]'), ret = box.querySelector('[data-return-only]');
    if (ret) {
      var on = trip.value === "Return";
      ret.hidden = !on;
      ret.querySelector("input").disabled = !on;
    }
    var start = box.querySelector('[name="date"]');
    ["return", "checkout"].forEach(function (n) {
      var end = box.querySelector('[name="' + n + '"]');
      if (end && start) end.min = start.value || today;
    });
  }

  function show(tab) {
    cur = tab;
    Array.prototype.forEach.call(tabs.children, function (b) {
      var on = b.dataset.id === tab.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on);
    });
    box.textContent = "";
    tab.fields.forEach(function (d) { box.appendChild(field(d)); });
    syncDates();
    done.hidden = true;
    form.hidden = false;
  }

  TABS.forEach(function (t) {
    var b = el("button", { type: "button" });
    b.setAttribute("role", "tab");
    b.dataset.id = t.id;
    b.appendChild(el("i", { textContent: t.icon }));
    b.appendChild(el("span", { textContent: t.label }));
    b.addEventListener("click", function () { show(t); });
    tabs.appendChild(b);
  });

  box.addEventListener("change", syncDates);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var mobile = form.elements.mobile, digits = mobile.value.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      mobile.setCustomValidity("Enter a mobile number with at least 10 digits");
      mobile.reportValidity();
      return;
    }
    var go = form.querySelector(".qgo");
    if (go.disabled) return;
    var ref = reference(), service = cur.label, details = [];
    cur.fields.forEach(function (d) {
      var input = box.querySelector('[name="' + d.name + '"]');
      if (!input.disabled && input.value !== "") details.push(d.label + ": " + input.value);
    });
    var name = form.elements.name.value.trim(), phone = mobile.value.trim(), notes = form.elements.notes.value.trim();
    var lines = ["Hi E2E, I need a quote.", "Ref: " + ref, "Service: " + service].concat(details, ["Name: " + name, "Mobile: " + phone]);
    if (notes) lines.push("Notes: " + notes);

    go.disabled = true;
    go.textContent = "Sending…";
    save({ ref: ref, service: service, name: name, mobile: phone, details: details.join("\n"), notes: notes, website: form.elements.website.value })
      .then(function (saved) {
        go.disabled = false;
        go.textContent = "Get my quote";
        document.getElementById("qtitle").textContent = saved ? "Thank you, we have your request" : "One more step: send it to us";
        document.getElementById("qnote").textContent = saved
          ? "Our team will contact you. You can also send it on WhatsApp for a quicker chat."
          : "We receive your request only after you send the WhatsApp message.";
        document.getElementById("qref").textContent = ref;
        document.getElementById("qsummary").textContent = lines.slice(2).join("\n");
        document.getElementById("qsend").href = wa(tag(lines.join("\n")));
        form.hidden = true;
        done.hidden = false;
        done.focus();
      });
  });

  /* Contact form further down the page: the page script opens WhatsApp, this saves a copy. */
  document.getElementById("lead").addEventListener("submit", function (e) {
    var d = new FormData(e.target), details = [];
    if (d.get("date")) details.push("Date: " + d.get("date"));
    if (d.get("guests")) details.push("Guests: " + d.get("guests"));
    save({ ref: reference(), service: d.get("service"), name: d.get("name"), mobile: d.get("mobile"), details: details.join("\n"), notes: d.get("notes"), website: "" });
  });

  form.elements.mobile.addEventListener("input", function () { this.setCustomValidity(""); });
  document.getElementById("qedit").addEventListener("click", function () { done.hidden = true; form.hidden = false; });

  show(TABS[0]);
})();
