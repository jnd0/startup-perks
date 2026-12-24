export default {
  fetch(request: Request) {
    const target = new URL(request.url);
    target.protocol = "https:";
    target.host = "startup-perks.com";
    target.port = "";
    return Response.redirect(target.href, 301);
  },
};
