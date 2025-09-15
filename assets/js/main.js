let url = location.host;//so it works locally and online

$("table").rtResponsiveTables();//for the responsive tables plugin

$("#add_drug").submit(function(event) {
    event.preventDefault(); // ngăn reload mặc định

    var unindexed_array = $(this).serializeArray();
    var data = {};

    $.map(unindexed_array, function(n, i){
        data[n['name']] = n['value'];
    });

    var request = {
        "url": `http://${url}/api/drugs`,
        "method": "POST",
        "data": data
    };

    $.ajax(request)
        .done(function(response) {
            alert("Drug added successfully!");
            window.location.href = "/manage"; // chuyển về trang quản lý
        })
        .fail(function(xhr) {
            if (xhr.responseJSON && xhr.responseJSON.message) {
                alert("Error: " + xhr.responseJSON.message);
            } else {
                alert("Error: Unable to add drug.");
            }
        });
});


$("#update_drug").submit(function(event) {
  event.preventDefault();

  var unindexed_array = $(this).serializeArray();
  var data = {};
  $.map(unindexed_array, function(n) { data[n['name']] = n['value']; });

  var id = data.id; // lấy từ hidden input

  var request = {
    url: `http://${url}/api/drugs/${id}`,
    method: "PUT",
    data: data
  };

  $.ajax(request)
    .done(function(response) {
      alert("Drug updated successfully!");
      window.location.href = "/manage";
    })
    .fail(function(xhr) {
      if (xhr.responseJSON && xhr.responseJSON.message) {
        alert("Error: " + xhr.responseJSON.message);
      } else {
        alert("Error: Unable to update drug.");
      }
    });
});

if(window.location.pathname == "/manage"){//since items are listed on manage
    $ondelete = $("table tbody td a.delete"); //select the anchor with class delete
    $ondelete.click(function(){//add click event listener
        let id = $(this).attr("data-id") // pick the value from the data-id

        let request = {//save API request in variable
            "url" : `http://${url}/api/drugs/${id}`,
            "method" : "DELETE"
        }

        if(confirm("Do you really want to delete this drug?")){// bring out confirm box
            $.ajax(request).done(function(response){// if confirmed, send API request
                alert("Drug deleted Successfully!");//show an alert that it's done
                location.reload();//reload the page
            })
        }

    })
}

if (window.location.pathname == "/purchase") {
    $("#purchase_table").hide();

    $("#drug_days").submit(function (event) {
        event.preventDefault();
        $("#purchase_table").show();

        let days = +$("#days").val();

        if (isNaN(days) || days <= 0) {
            alert("Vui lòng nhập số ngày hợp lệ!");
            return;
        }

        // Gọi API lấy danh sách thuốc
        $.get(`http://${url}/api/drugs`, function (drugs) {
            let rows = "";

            drugs.forEach((drug, index) => {
                let pillsPerDay = 0;

                // Nếu dosage là chuỗi có dạng "2-morning,1-afternoon,1-night"
                if (typeof drug.dosage === "string") {
                    let matches = drug.dosage.match(/\d+/g); // lấy tất cả số trong chuỗi
                    if (matches) {
                        pillsPerDay = matches.map(Number).reduce((a, b) => a + b, 0);
                    }
                } else {
                    // Nếu dosage là số
                    pillsPerDay = parseInt(drug.dosage) || 0;
                }

                let totalPills = days * pillsPerDay;
                let cards = Math.ceil(totalPills / 10);  // 1 card = 10 viên
                let packs = Math.ceil(cards / 10);       // 1 pack = 10 cards

                rows += `
                    <tr>
                        <td>${index + 1}</td>   <!-- ID theo thứ tự -->
                        <td>${drug.name}</td>   <!-- Tên thuốc -->
                        <td>${cards}</td>
                        <td>${packs}</td>
                    </tr>
                `;
            });

            $("#purchase_table tbody").html(rows);
        });
    });
}

