import type { IncomingMessage, ServerResponse } from "http";
import { insertProduct, readProduct } from "../service/product_service";
import type { IProduct } from "../type/type_product";
import { parseBody } from "../utility/parse_body";
import { sendResponse } from "../utility/sendResponce";

export const productsController = async (
  req: IncomingMessage,
  res: ServerResponse,
) => {
  const url = req.url;
  const method = req.method;
  // product=> url?.url
  const urlPath = url?.split("/");
  const id = urlPath && urlPath[1] === "products" ? Number(urlPath[2]) : null;

  if (url === "/products" && method === "GET") {
    const products = readProduct();
    sendResponse(res, 200, true, "Products retrived successfully", products);
  } else if (method === "GET" && id !== null) {
    const products = readProduct();
    const singleProduct = products.find(
      (product: IProduct) => product.id === id,
    );
    if (!singleProduct) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          status: false,
          message: "Product not found",
          errorCode: "404",
          data: null,
        }),
      );
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Product retrived successfully",
        data: singleProduct,
      }),
    );
  } else if (method === "POST" && url === "/products") {
    const body = await parseBody(req);
    const newProduct = {
      id: Date.now(),
      ...body,
    };
    const products = readProduct();
    products.push(newProduct);
    insertProduct(products);
    console.log("Get Body", newProduct);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Product created successfully",
      }),
    );
  } else if (method === "PUT" && id !== null) {
    const body = await parseBody(req);
    const products = readProduct();
    const index = products.findIndex((p: IProduct) => p.id === id);
    if (index < 0) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          status: false,
          message: "Product not found",
          errorCode: "404",
          data: null,
        }),
      );
    }
    products[index] = { id: products[index].id, ...body };
    insertProduct(products);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Product updated successfully",
        data: products[index],
      }),
    );
  } else if (method === "DELETE" && id !== null) {
    const products = readProduct();
    const index = products.findIndex((p: IProduct) => p.id === id);
    if (index < 0) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          status: false,
          message: "Product not found",
          errorCode: "404",
          data: null,
        }),
      );
    }
    products.splice(index, 1);
    insertProduct(products);
    console.log(products);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Product deleted successfully",
        data: "",
      }),
    );
  }
};
